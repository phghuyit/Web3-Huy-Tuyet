import apiClient from "./apiClient.js";
import { getAnimalCategories } from "./petApi.js";

// Phí nền tảng, khớp PLATFORM_FEE_RATE trong PaymentService của payment-service
export const PLATFORM_FEE_RATE = 0.1;

const TYPES = ["BOARDING", "WALKING", "DROP_IN", "GROOMING"];
const DEFAULT_MINUTES = { WALKING: 45, DROP_IN: 30, GROOMING: 60 }; // lưu trú tính theo đêm nên không có thời lượng

// Backend lưu mỗi cặp dịch vụ + loài là 1 dòng SitterService. Gom lại thành 4 dịch vụ, mỗi dịch vụ một dòng giá cho mỗi loài;
// dòng chưa có trên backend thì id = null.
function toServices(rows, categories) {
  // Loài đã bị admin ẩn nhưng bảo mẫu còn dòng giá cũ thì vẫn hiện để tắt được
  const animals = categories.map(({ id, name }) => ({ id, name }));
  rows.forEach((row) => {
    if (!animals.some((animal) => animal.id === row.animalCategoryId)) animals.push({ id: row.animalCategoryId, name: row.animalCategoryName });
  });
  return TYPES.map((serviceType) => {
    const rates = animals.map((animal) => {
      const row = rows.find((item) => item.serviceType === serviceType && item.animalCategoryId === animal.id);
      return {
        key: `${serviceType}-${animal.id}`,
        id: row?.id ?? null,
        animalCategoryId: animal.id,
        animalName: animal.name,
        basePrice: row?.basePrice ?? "",
        durationMinutes: row?.durationMinutes ?? DEFAULT_MINUTES[serviceType] ?? null,
        maxPetWeightKg: row?.maxPetWeightKg ?? "",
        description: row?.description ?? "",
        isActive: row?.isActive ?? false,
      };
    });
    return { serviceType, isActive: rates.some((rate) => rate.isActive), rates };
  });
}

export async function getSitterPricing(sitterId) {
  const [rows, categories] = await Promise.all([apiClient.get(`/api/identity/sitter/services/${encodeURIComponent(sitterId)}`), getAnimalCategories()]);
  return toServices(Array.isArray(rows) ? rows : [], categories);
}

const toPayload = (serviceType, rate, isActive) => ({
  serviceType,
  animalCategoryId: rate.animalCategoryId,
  basePrice: Number(rate.basePrice),
  durationMinutes: serviceType === "BOARDING" ? null : Number(rate.durationMinutes),
  maxPetWeightKg: rate.maxPetWeightKg === "" ? null : Number(rate.maxPetWeightKg),
  description: rate.description.trim() || null,
  isActive,
});

// Chỉ gửi những dòng có thay đổi. Dòng đang tắt giữ nguyên giá đã lưu, chỉ đổi trạng thái.
export async function saveSitterPricing(saved, draft) {
  for (const service of draft) {
    const oldRates = saved.find((item) => item.serviceType === service.serviceType).rates;
    for (const rate of service.rates) {
      const old = oldRates.find((item) => item.key === rate.key);
      const active = service.isActive && rate.isActive;
      if (!rate.id) {
        if (active) await apiClient.post("/api/identity/sitter/services", toPayload(service.serviceType, rate, true));
        continue;
      }
      const before = toPayload(service.serviceType, old, old.isActive);
      const after = active ? toPayload(service.serviceType, rate, true) : { ...before, isActive: false };
      if (JSON.stringify(before) !== JSON.stringify(after)) await apiClient.put(`/api/identity/sitter/services/${encodeURIComponent(rate.id)}`, after);
    }
  }
}
