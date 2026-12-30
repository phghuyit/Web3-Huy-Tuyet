// Nguồn dữ liệu cho các trang Tin nhắn, Đánh giá, Thu nhập, Hồ sơ cá nhân, Cài đặt của bảo mẫu.
// Component chỉ gọi các hàm ở đây, không đụng trực tiếp tới dữ liệu mẫu, để khi có API chỉ cần sửa file này.
//
// HIỆN TẠI TẤT CẢ ĐỀU DÙNG DỮ LIỆU MẪU (lib/mock/sitter*.js), chưa gọi backend:
// - useX() trả về { status: "loading" | "error" | "ready", data, reload }, đang luôn "ready".
// - Các hàm lưu (send/save/submit...) trả về Promise, đang giả lập độ trễ mạng; dữ liệu mất khi tải lại trang.
import apiClient from "./apiClient.js";
import { MOCK_EARNINGS_SUMMARY, MOCK_BANK_ACCOUNT, MOCK_DAILY_EARNINGS, MOCK_PAYOUTS, MOCK_TRANSACTIONS, PLATFORM_FEE_RATE } from "@/lib/mock/sitterEarnings";

const SITTER_COLORS = ["bg-peach", "bg-lilac", "bg-mint", "bg-pink", "bg-butter"];
const pickColor = (id = "") => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash + id.charCodeAt(i)) % SITTER_COLORS.length;
  return SITTER_COLORS[hash];
};

export function normalizeSitter(profile, userInfo = null, services = null) {
  if (!profile) return null;
  const rawServices = Array.isArray(services) ? services : Array.isArray(profile.services) ? profile.services : [];
  return {
    id: profile.userId,
    name: profile.fullName || userInfo?.fullName || "Bảo mẫu PawMew",
    avatarUrl: profile.avatarUrl || userInfo?.avatarUrl || null,
    phone: userInfo?.phone ?? "",
    bio: profile.bio ?? "",
    certifications: profile.certifications ?? "",
    experienceYears: profile.experienceYears ?? 0,
    province: profile.province ?? "",
    ward: profile.ward ?? "",
    photos: Array.isArray(profile.facilityPhotoUrls) ? profile.facilityPhotoUrls : [],
    kycStatus: profile.kycStatus ?? "VERIFIED",
    isAcceptingBookings: profile.isAcceptingBookings !== false,
    rating: Number(profile.rating ?? 0),
    ratingCount: profile.ratingCount ?? 0,
    color: pickColor(profile.userId),
    offDays: [],
    reviews: [],
    services: rawServices
      .filter((s) => s.isActive !== false)
      .map((s) => ({
        id: s.id,
        type: s.serviceType,
        animal: s.animalCategoryId,
        animalName: s.animalCategoryName ?? "",
        price: Number(s.basePrice ?? 0),
        durationMinutes: s.durationMinutes ?? null,
        maxPetWeightKg: s.maxPetWeightKg ?? null,
        description: s.description ?? "",
      })),
  };
}

export async function searchSitters(filters = {}) {
  const params = {};
  if (filters.province) params.province = filters.province;
  if (filters.ward) params.ward = filters.ward;
  if (filters.animalCategoryId) params.animalCategoryId = filters.animalCategoryId;
  if (filters.serviceType) params.serviceType = filters.serviceType;
  if (filters.minPrice) params.minPrice = filters.minPrice;
  if (filters.maxPrice) params.maxPrice = filters.maxPrice;
  const list = await apiClient.get("/api/identity/sitters", { params });
  return Array.isArray(list) ? list.map((item) => normalizeSitter(item)) : [];
}

export async function getSitterProfileById(sitterId) {
  return apiClient.get(`/api/identity/sitter/profile/${sitterId}`);
}

export async function getSitterServicesById(sitterId) {
  const list = await apiClient.get(`/api/identity/sitter/services/${sitterId}`);
  return Array.isArray(list) ? list : [];
}

export async function getPublicUserById(userId) {
  return apiClient.get(`/api/identity/user/${userId}/public`);
}
import { MOCK_CONVERSATIONS } from "@/lib/mock/sitterMessages";
import { MOCK_FACILITY_PHOTOS, MOCK_KYC, MOCK_SITTER_PROFILE, MOCK_SITTER_SERVICES } from "@/lib/mock/sitterProfile";
import { MOCK_MARKET_RATES, MOCK_SITTER_PRICING } from "@/lib/mock/sitterPricing";
import { MOCK_REVIEW_SUMMARY, MOCK_REVIEWS } from "@/lib/mock/sitterReviews";
import { MOCK_SESSIONS, MOCK_SITTER_SETTINGS } from "@/lib/mock/sitterSettings";

const ready = (data) => ({ status: "ready", data, reload: () => {} });

// Giả lập gọi API: trả kết quả sau một chút
const mockRequest = (result, ms = 500) => new Promise((resolve) => setTimeout(() => resolve(result), ms));

// ---------- Tin nhắn ----------
// TODO (nối backend): CHƯA có service chat / realtime. Cần API danh sách hội thoại, lịch sử tin nhắn,
// gửi tin (kèm ảnh), đánh dấu đã đọc; realtime qua WebSocket. Hiện tin nhắn mới chỉ nằm trên giao diện.
export const useSitterMessages = () => ready({ conversations: MOCK_CONVERSATIONS });
export const sendMessage = (conversationId, message) => mockRequest({ ...message, id: `local-${Date.now()}` }, 300);
export const markConversationRead = (conversationId) => mockRequest(conversationId, 0);

// ---------- Đánh giá ----------
// TODO (nối backend): ĐÃ CÓ GET /api/reviews và PUT /api/reviews/{id}/reply (booking-service).
// Còn thiếu: lọc theo sitterId, phân trang, phân bố số sao, tên bé / dịch vụ / ảnh gửi kèm trong ReviewResponse.
export const useSitterReviews = () => ready({ summary: MOCK_REVIEW_SUMMARY, reviews: MOCK_REVIEWS });
export const replyToReview = (reviewId, sitterReply) => mockRequest({ sitterReply, sitterRepliedAt: new Date().toISOString() });

// ---------- Thu nhập ----------
// TODO (nối backend): payment-service CHƯA có API (tổng hợp, theo ngày, khoản thanh toán, giao dịch, xuất file).
// Xuất CSV hiện làm ở trình duyệt từ dữ liệu đang có.
export const useSitterEarnings = () =>
  ready({ summary: MOCK_EARNINGS_SUMMARY, daily: MOCK_DAILY_EARNINGS, payouts: MOCK_PAYOUTS, transactions: MOCK_TRANSACTIONS, bank: MOCK_BANK_ACCOUNT, feeRate: PLATFORM_FEE_RATE });

// ---------- Hồ sơ cá nhân ----------
// TODO (nối backend): ĐÃ CÓ GET /api/identity/sitter/profile/{sitterId} và GET /api/identity/sitter/services/{sitterId}.
// Còn thiếu API cập nhật hồ sơ (SitterProfileUpdateRequest đã có DTO), gửi KYC, tải / xóa ảnh, cập nhật dịch vụ.
export const useSitterProfile = () => ready({ profile: MOCK_SITTER_PROFILE, kyc: MOCK_KYC, photos: MOCK_FACILITY_PHOTOS, services: MOCK_SITTER_SERVICES });
export const saveSitterProfile = (profile) => mockRequest(profile);
export const submitKyc = (kyc) => mockRequest({ ...kyc, status: "PENDING", submittedAt: new Date().toISOString() });
export const saveSitterServices = (services) => mockRequest(services);

// ---------- Cài đặt ----------
// TODO (nối backend): chưa có API cài đặt; isAcceptingBookings lưu qua cập nhật SitterProfile khi có API.
export const useSitterSettings = () => ready({ settings: MOCK_SITTER_SETTINGS, sessions: MOCK_SESSIONS });
export const saveSitterSettings = (settings) => mockRequest(settings, 700);
export const changePassword = () => mockRequest(true, 700);
export const revokeSession = (sessionId) => mockRequest(sessionId, 300);
// TODO (nối backend): chưa có API đổi email (gửi liên kết xác nhận) / đổi số điện thoại / yêu cầu khóa tài khoản.
export const requestEmailChange = (email) => mockRequest(email, 600);
export const requestAccountLock = (reason) => mockRequest({ reason, requestedAt: new Date().toISOString() }, 700);

// ---------- Bảng giá ----------
// TODO (nối backend): GET /api/identity/sitter/services/{sitterId} đã có (mỗi dòng giá = 1 SitterService);
// chưa có API lưu / bật tắt dịch vụ và API giá tham khảo khu vực.
export const useSitterPricing = () => ready({ services: MOCK_SITTER_PRICING, market: MOCK_MARKET_RATES, feeRate: PLATFORM_FEE_RATE });
export const saveSitterPricing = (services) => mockRequest(services, 700);
