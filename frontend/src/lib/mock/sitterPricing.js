// DỮ LIỆU MẪU trang Bảng giá của bảo mẫu.
// TODO (nối backend): mỗi dòng giá (rates[i]) ứng với 1 SitterService của identity-pet-service
// (serviceType + animalCategoryName + basePrice + maxPetWeightKg + isActive), lấy qua GET /api/identity/sitter/services/{sitterId}.
// Chưa có API lưu bảng giá; giá tham khảo khu vực cũng chưa có API.

export const PRICING_ANIMALS = { dog: "Chó", cat: "Mèo" };

export const MOCK_SITTER_PRICING = [
  {
    serviceType: "BOARDING",
    unit: "đêm",
    description: "Bé ở lại nhà bạn qua đêm, có phòng riêng và sân chơi.",
    isActive: true,
    rates: [
      { id: "p-boarding-dog", animal: "dog", basePrice: 320000, maxPetWeightKg: 20, isActive: true },
      { id: "p-boarding-cat", animal: "cat", basePrice: 250000, maxPetWeightKg: null, isActive: true },
    ],
  },
  {
    serviceType: "WALKING",
    unit: "lượt 45 phút",
    description: "Dắt bé đi dạo quanh công viên, báo lại quãng đường sau mỗi lượt.",
    isActive: true,
    rates: [{ id: "p-walking-dog", animal: "dog", basePrice: 90000, maxPetWeightKg: 25, isActive: true }],
  },
  {
    serviceType: "DROP_IN",
    unit: "lượt 30 phút",
    description: "Ghé nhà khách cho ăn, thay nước, dọn cát và chơi với bé.",
    isActive: true,
    rates: [
      { id: "p-dropin-dog", animal: "dog", basePrice: 80000, maxPetWeightKg: null, isActive: true },
      { id: "p-dropin-cat", animal: "cat", basePrice: 80000, maxPetWeightKg: null, isActive: true },
    ],
  },
  {
    serviceType: "GROOMING",
    unit: "lượt",
    description: "Tắm, sấy, chải lông và cắt móng tại nhà bạn.",
    isActive: false,
    rates: [
      { id: "p-grooming-dog", animal: "dog", basePrice: 150000, maxPetWeightKg: 15, isActive: true },
      { id: "p-grooming-cat", animal: "cat", basePrice: 180000, maxPetWeightKg: null, isActive: true },
    ],
  },
];

// Khoảng giá phổ biến ở khu vực của bảo mẫu (mẫu). key = serviceType + "-" + animal
export const MOCK_MARKET_RATES = {
  area: "Phường Nhiêu Lộc",
  ranges: {
    "BOARDING-dog": [250000, 380000],
    "BOARDING-cat": [200000, 300000],
    "WALKING-dog": [70000, 120000],
    "DROP_IN-dog": [60000, 110000],
    "DROP_IN-cat": [60000, 110000],
    "GROOMING-dog": [150000, 300000],
    "GROOMING-cat": [180000, 320000],
  },
};

export const WEIGHT_LIMITS = [
  { value: 10, label: "Đến 10kg" },
  { value: 15, label: "Đến 15kg" },
  { value: 20, label: "Đến 20kg" },
  { value: 25, label: "Đến 25kg" },
  { value: 40, label: "Đến 40kg" },
  { value: "", label: "Không giới hạn" },
];
