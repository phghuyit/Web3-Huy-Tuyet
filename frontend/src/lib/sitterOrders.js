// Nguồn dữ liệu của trang Đơn nhận được (bảo mẫu). Component chỉ gọi useSitterOrders(), không đụng trực tiếp tới dữ liệu mẫu,
// để khi có API chỉ cần sửa file này.
//
// TODO (nối backend) — booking-service CHƯA có các API dưới, đang dùng dữ liệu mẫu (lib/mock/sitter.js):
// - danh sách đơn gửi tới bảo mẫu (lọc theo sitterId, kèm thông tin thú cưng + khách)
// - chấp nhận đơn (PENDING_SITTER → AWAITING_PAYMENT), từ chối đơn kèm lý do (→ REJECTED)
// - check-in (CONFIRMED → IN_PROGRESS), xác nhận hoàn thành (IN_PROGRESS → COMPLETED)
// - tỉ lệ phản hồi đúng hạn của bảo mẫu
// Hiện có: GET /api/bookings/{id} (xem 1 đơn), POST /api/bookings (khách tạo đơn).
// Khi nối: đổi hàm dưới thành gọi API (fetch/useEffect), trả về status "loading" lúc chờ và "error" kèm reload khi lỗi.
import { MOCK_SITTER_ORDERS, MOCK_SITTER_STATS } from "@/lib/mock/sitter";

const MOCK = { orders: MOCK_SITTER_ORDERS, responseRate: MOCK_SITTER_STATS.responseRate };

// Trả về { status: "loading" | "error" | "ready", data: { orders, responseRate }, reload }
export function useSitterOrders() {
  return { status: "ready", data: MOCK, reload: () => {} };
}
