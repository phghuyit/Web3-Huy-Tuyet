// Nhãn tiếng Việt và màu của mọi trạng thái trong tài liệu nghiệp vụ.
// tone: amber (đang chờ) | red (có vấn đề) | green (xong) | blue (đang chạy) | violet | gray (đã đóng)
export const BOOKING_STATUS = {
  PENDING_SITTER: ["Chờ bảo mẫu", "amber"],
  AWAITING_PAYMENT: ["Chờ thanh toán", "violet"],
  CONFIRMED: ["Đã xác nhận", "blue"],
  IN_PROGRESS: ["Đang chăm sóc", "green"],
  COMPLETED: ["Hoàn thành", "green"],
  REJECTED: ["Bảo mẫu từ chối", "gray"],
  EXPIRED: ["Hết hạn", "gray"],
  CANCELLED: ["Đã hủy", "red"],
};
export const PAYMENT_STATUS = {
  PENDING: ["Chờ thanh toán", "amber"],
  SUCCESS: ["Thành công", "green"],
  FAILED: ["Thất bại", "gray"],
  DUPLICATE: ["Trả trùng", "red"],
  ORPHANED: ["Tiền về trễ", "violet"],
};
export const PAYOUT_STATUS = {
  NONE: ["Chưa quyết toán", "gray"],
  HOLDING: ["Đang giữ 3 ngày", "blue"],
  DISPUTED: ["Có khiếu nại", "red"],
  READY_FOR_PAYOUT: ["Chờ chi trả", "amber"],
  PAID: ["Đã trả", "green"],
  CANCELLED: ["Không chi trả", "gray"],
};
export const REFUND_STATUS = { PENDING: ["Chờ hoàn tiền", "amber"], FAILED: ["Hoàn tiền lỗi", "red"], COMPLETED: ["Đã hoàn", "green"] };
export const KYC_STATUS = { DRAFT: ["Bản nháp", "gray"], PENDING: ["Chờ duyệt", "amber"], VERIFIED: ["Đã duyệt", "green"], REJECTED: ["Bị từ chối", "red"] };
export const USER_STATUS = { ACTIVE: ["Hoạt động", "green"], INACTIVE: ["Tạm ngưng", "amber"], BANNED: ["Đã khóa", "red"] };
export const NEWS_STATUS = { DRAFT: ["Bản nháp", "amber"], PUBLISHED: ["Đã đăng", "green"], ARCHIVED: ["Lưu trữ", "gray"] };

export const ROLE = { CUSTOMER: ["Khách hàng", "blue"], PET_SITTER: ["Bảo mẫu", "violet"], ADMIN: ["Quản trị", "gray"] };
export const SERVICE = { BOARDING: "Trông giữ tại nhà", WALKING: "Dắt đi dạo", GROOMING: "Tắm và cắt tỉa", DROP_IN: "Ghé thăm" };
export const REFUND_REASON = { CANCELLATION: "Hủy đơn", DUPLICATE_PAYMENT: "Khách trả trùng", ORPHANED_PAYMENT: "Tiền về trễ", DISPUTE_REFUND: "Khách thắng khiếu nại" };
export const REFUND_METHOD = { BANK_TRANSFER: "Chuyển khoản ngân hàng", VNPAY_REFUND: "Hoàn qua VNPay" };
export const SETTLEMENT = {
  COMPLETED: "Đơn hoàn thành",
  CUSTOMER_CANCEL_FREE: "Khách hủy trong hạn",
  CUSTOMER_CANCEL_LATE: "Khách hủy sát giờ",
  SITTER_CANCEL: "Bảo mẫu hủy",
  SITTER_CANCEL_LATE: "Bảo mẫu hủy sát giờ",
  ADMIN_CANCEL: "Quản trị viên hủy",
};
export const CANCELLED_BY = { CUSTOMER: "Khách hàng", SITTER: "Bảo mẫu", SYSTEM: "Hệ thống", ADMIN: "Quản trị viên" };
export const ACTIVITY = {
  CHECK_IN: "Bắt đầu",
  FEED: "Cho ăn",
  WALK: "Dắt dạo",
  PLAY: "Vui chơi",
  MEDICATION: "Cho uống thuốc",
  HEALTH_NOTE: "Ghi chú sức khỏe",
  INCIDENT: "Sự cố",
  CHECK_OUT: "Kết thúc",
};
