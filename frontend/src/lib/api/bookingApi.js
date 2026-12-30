import apiClient from "./apiClient.js";

const toTimeHM = (iso) => {
  if (!iso) return "09:00";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "09:00";
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const speciesSlug = (name = "") => {
  const lower = name.toLowerCase();
  if (lower.includes("chó") || lower.includes("dog")) return "dog";
  if (lower.includes("mèo") || lower.includes("cat")) return "cat";
  return "small";
};

function buildEvents(raw) {
  const events = [];
  if (raw.createdAt) events.push({ label: "Đã gửi yêu cầu đặt lịch", at: raw.createdAt });
  if (raw.acceptedAt) events.push({ label: `${raw.sitterName || "Bảo mẫu"} đã chấp nhận đơn`, at: raw.acceptedAt });
  if (raw.rejectedAt) events.push({ label: `${raw.sitterName || "Bảo mẫu"} đã từ chối đơn`, at: raw.rejectedAt });
  if (raw.confirmedAt) events.push({ label: "Xác nhận thanh toán thành công", at: raw.confirmedAt });
  if (raw.sitterStartAt) events.push({ label: `${raw.sitterName || "Bảo mẫu"} bắt đầu chăm sóc`, at: raw.sitterStartAt });
  if (raw.sitterCompletedAt) events.push({ label: `${raw.sitterName || "Bảo mẫu"} hoàn thành dịch vụ`, at: raw.sitterCompletedAt });
  if (raw.expiredAt) events.push({ label: "Đơn đã hết hạn", at: raw.expiredAt });
  if (raw.cancelledAt) {
    const who =
      raw.cancelledBy === "SITTER"
        ? raw.sitterName || "Bảo mẫu"
        : raw.cancelledBy === "SYSTEM"
          ? "Hệ thống"
          : "Bạn";
    events.push({ label: `${who} đã hủy đơn`, at: raw.cancelledAt });
  }
  return events.sort((a, b) => new Date(a.at) - new Date(b.at));
}

export function normalizeBooking(raw) {
  if (!raw) return null;
  const details = Array.isArray(raw.details) ? raw.details : [];
  return {
    id: raw.id,
    bookingCode: raw.bookingCode ?? raw.id,
    customerId: raw.customerId,
    customerName: raw.customerName ?? "",
    customerPhone: raw.customerPhone ?? "",
    sitterId: raw.sitterId,
    sitterName: raw.sitterName ?? "Bảo mẫu",
    sitterPhone: raw.sitterPhone ?? "",
    serviceStartAt: raw.serviceStartAt,
    serviceEndAt: raw.serviceEndAt,
    petCount: raw.petCount ?? 0,
    total: Number(raw.totalAmount ?? 0),
    customerNote: raw.customerNote ?? "",
    status: raw.status,
    sitterResponseDeadline: raw.sitterResponseDeadline ?? null,
    acceptedAt: raw.acceptedAt ?? null,
    paymentExpiresAt: raw.paymentExpiresAt ?? null,
    confirmedAt: raw.confirmedAt ?? null,
    freeCancelUntil: raw.freeCancelUntil ?? null,
    paidAt: raw.confirmedAt ?? null,
    startedAt: raw.sitterStartAt ?? null,
    completedAt: raw.sitterCompletedAt ?? null,
    rejectedAt: raw.rejectedAt ?? null,
    expiredAt: raw.expiredAt ?? null,
    cancelledAt: raw.cancelledAt ?? null,
    cancelledBy: raw.cancelledBy ?? null,
    cancelReason: raw.cancelReason ?? "",
    lateCancel: Boolean(raw.isLateCancellation),
    createdAt: raw.createdAt,
    lines: details.map((d) => ({
      id: d.id,
      type: d.serviceType,
      serviceLocation: d.serviceLocation,
      date: d.startDate,
      endDate: d.serviceType === "BOARDING" ? d.endDate : undefined,
      time: toTimeHM(d.serviceStartAt),
      units: d.units ?? 1,
      subtotal: Number(d.subtotalAmount ?? 0),
      address: d.serviceAddress ?? "",
      ward: d.serviceWard ?? "",
      province: d.serviceProvince ?? "",
      pets: (d.pets ?? []).map((p) => ({
        id: p.petId,
        name: p.petNameSnapshot,
        animal: p.animalCategoryId,
        animalName: p.speciesSnapshot ?? "",
        photo: "",
        unitPrice: Number(p.unitPrice ?? 0),
        lineAmount: Number(p.lineAmount ?? 0),
      })),
    })),
    events: buildEvents(raw),
  };
}

export function normalizeSitterOrder(raw) {
  if (!raw) return null;
  const firstDetail = (raw.details ?? [])[0] ?? {};
  const firstPet = (firstDetail.pets ?? [])[0] ?? {};
  const deadline =
    raw.status === "PENDING_SITTER"
      ? raw.sitterResponseDeadline
      : raw.status === "AWAITING_PAYMENT"
        ? raw.paymentExpiresAt
        : undefined;
  return {
    id: raw.id,
    bookingCode: raw.bookingCode ?? raw.id,
    status: raw.status,
    createdAt: raw.createdAt,
    deadline: deadline ?? undefined,
    start: firstDetail.serviceStartAt || raw.serviceStartAt,
    end: firstDetail.serviceEndAt || raw.serviceEndAt,
    units: firstDetail.units ?? 1,
    total: Number(raw.totalAmount ?? 0),
    service: firstDetail.serviceType ?? "BOARDING",
    customer: raw.customerName ?? "Khách hàng",
    customerPhone: raw.customerPhone ?? "",
    place: [firstDetail.serviceWard, firstDetail.serviceProvince].filter(Boolean).join(", "),
    address: firstDetail.serviceAddress ?? "",
    ward: firstDetail.serviceWard ?? "",
    province: firstDetail.serviceProvince ?? "",
    note: raw.customerNote ?? "",
    reason: raw.cancelReason ?? "",
    rating: null,
    pet: {
      id: firstPet.petId ?? "",
      name: firstPet.petNameSnapshot ?? "Thú cưng",
      animal: speciesSlug(firstPet.speciesSnapshot),
      animalName: firstPet.speciesSnapshot ?? "Thú cưng",
      photo: "",
    },
    petCount: raw.petCount ?? (firstDetail.pets?.length || 1),
    details: raw.details ?? [],
  };
}

export async function createBooking(payload) {
  const raw = await apiClient.post("/api/bookings/create", payload);
  return normalizeBooking(raw);
}

export async function getMyBookings() {
  const list = await apiClient.get("/api/bookings/my");
  return Array.isArray(list) ? list.map(normalizeBooking) : [];
}

export async function getSitterBookings() {
  const list = await apiClient.get("/api/bookings/sitter/my");
  return Array.isArray(list) ? list.map(normalizeSitterOrder) : [];
}

export async function getBookingById(bookingId) {
  const raw = await apiClient.get(`/api/bookings/booking/${bookingId}`);
  return normalizeBooking(raw);
}

export async function acceptBooking(bookingId) {
  const raw = await apiClient.patch(`/api/bookings/${bookingId}/accept`);
  return normalizeBooking(raw);
}

export async function rejectBooking(bookingId, reason) {
  const raw = await apiClient.patch(`/api/bookings/${bookingId}/reject`, { reason: reason || null });
  return normalizeBooking(raw);
}

export async function cancelBooking(bookingId, reason) {
  const raw = await apiClient.patch(`/api/bookings/${bookingId}/cancel`, { reason: reason || null });
  return normalizeBooking(raw);
}

export async function confirmBooking(bookingId) {
  const raw = await apiClient.patch(`/api/bookings/${bookingId}/confirm`);
  return normalizeBooking(raw);
}

export async function startBooking(bookingId) {
  const raw = await apiClient.patch(`/api/bookings/${bookingId}/start`);
  return normalizeBooking(raw);
}

export async function completeBooking(bookingId) {
  const raw = await apiClient.patch(`/api/bookings/${bookingId}/complete`);
  return normalizeBooking(raw);
}
