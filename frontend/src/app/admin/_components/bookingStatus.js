const HOUR = 3600e3;

// Trạng thái Admin được phép chuyển tới để sửa lỗi cho bảo mẫu. Không có CANCELLED vì hủy đơn đi kèm hoàn tiền (nút Hủy đơn).
export function statusOptions(booking, payments, now) {
  const own = payments.filter((p) => p.bookingId === booking.id);
  const paid = own.find((p) => p.status === "SUCCESS");
  const inTime = new Date(booking.serviceStartAt) - 2 * HOUR > now; // còn kịp cho bảo mẫu phản hồi và khách thanh toán
  const linkOpen = own.some((p) => p.status === "PENDING" && new Date(p.linkExpiresAt) > now);
  switch (booking.status) {
    case "PENDING_SITTER":
      return inTime ? ["AWAITING_PAYMENT", "REJECTED"] : ["REJECTED"];
    case "AWAITING_PAYMENT":
      if (paid) return ["CONFIRMED"];
      return inTime && !linkOpen ? ["PENDING_SITTER"] : [];
    case "CONFIRMED":
      return paid ? ["IN_PROGRESS", "COMPLETED"] : [];
    case "IN_PROGRESS":
      return paid ? ["COMPLETED", "CONFIRMED"] : [];
    case "COMPLETED":
      return paid?.payoutStatus === "HOLDING" ? ["IN_PROGRESS"] : [];
    case "REJECTED":
    case "EXPIRED":
      return inTime ? ["PENDING_SITTER", "AWAITING_PAYMENT"] : [];
    default:
      return [];
  }
}

export const LOCKED_REASON = {
  AWAITING_PAYMENT: "Chưa đổi được trạng thái: khách đang mở link thanh toán hoặc đã sát giờ dịch vụ.",
  CONFIRMED: "Không đổi được trạng thái vì chưa có giao dịch thanh toán thành công.",
  IN_PROGRESS: "Không đổi được trạng thái vì chưa có giao dịch thanh toán thành công.",
  COMPLETED: "Không đổi được trạng thái vì tiền của đơn đã qua bước giữ 3 ngày hoặc đang có khiếu nại.",
  REJECTED: "Không mở lại được vì đã qua hoặc quá sát giờ dịch vụ.",
  EXPIRED: "Không mở lại được vì đã qua hoặc quá sát giờ dịch vụ.",
  CANCELLED: "Đơn đã hủy không đổi trạng thái được vì đã chốt hoàn tiền.",
};
