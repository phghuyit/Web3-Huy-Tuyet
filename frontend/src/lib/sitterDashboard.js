// Nguồn dữ liệu của trang Tổng quan bảo mẫu. Component chỉ gọi useSitterDashboard(), không đụng trực tiếp tới dữ liệu mẫu,
// để khi có API chỉ cần sửa file này.
//
// TODO (nối backend) — hiện backend CHƯA có đủ API cho các phần dưới, đang dùng dữ liệu mẫu (lib/mock/sitter.js):
// - today:    ca chăm sóc hôm nay của bảo mẫu     → booking-service (chưa có API lấy đơn theo bảo mẫu)
// - requests: đơn PENDING_SITTER gửi tới bảo mẫu   → booking-service (chưa có API chấp nhận / từ chối)
// - stats:    số liệu tổng hợp                     → booking-service + payment-service + reviews (GET /api/reviews)
// - profile:  các mục hồ sơ còn thiếu              → identity-pet-service (GET /api/identity/sitter/profile/{sitterId})
// Khi nối: đổi hàm dưới thành gọi API (fetch/useEffect), trả về status "loading" lúc chờ và "error" kèm reload khi lỗi.
import {
  MOCK_SITTER_PROFILE_CHECKS,
  MOCK_SITTER_REQUESTS,
  MOCK_SITTER_STATS,
  MOCK_SITTER_TODAY,
} from "@/lib/mock/sitter";

const MOCK_DASHBOARD = {
  today: MOCK_SITTER_TODAY,
  requests: MOCK_SITTER_REQUESTS,
  stats: MOCK_SITTER_STATS,
  profileChecks: MOCK_SITTER_PROFILE_CHECKS,
};

// Trả về { status: "loading" | "error" | "ready", data, reload }
export function useSitterDashboard() {
  return { status: "ready", data: MOCK_DASHBOARD, reload: () => {} };
}
