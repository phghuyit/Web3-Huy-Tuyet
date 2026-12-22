package com.example.paymentservice.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Lỗi hệ thống chưa phân loại", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Mã lỗi không hợp lệ", HttpStatus.BAD_REQUEST),
    INVALID_INPUT(1002, "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    UNAUTHENTICATED(1003, "Chưa xác thực hoặc thông tin đăng nhập không đúng", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1004, "Bạn không có quyền thực hiện thao tác này", HttpStatus.FORBIDDEN),

    // Payment Transaction (VNPay)
    PAYMENT_NOT_FOUND(6001, "Không tìm thấy giao dịch thanh toán", HttpStatus.NOT_FOUND),
    PAYMENT_ALREADY_PAID(6002, "Đơn đặt lịch này đã được thanh toán thành công", HttpStatus.CONFLICT),
    PAYMENT_LINK_EXPIRED(6003, "Liên kết thanh toán đã hết hạn", HttpStatus.GONE),
    PAYMENT_SIGNATURE_INVALID(6004, "Chữ ký xác thực VNPay không hợp lệ", HttpStatus.BAD_REQUEST),
    PAYMENT_AMOUNT_MISMATCH(6005, "Số tiền thanh toán không khớp với đơn đặt lịch", HttpStatus.BAD_REQUEST),
    PAYMENT_STATUS_INVALID(6006, "Trạng thái giao dịch thanh toán không hợp lệ", HttpStatus.CONFLICT),
    PAYMENT_DUPLICATE(6007, "Phát hiện giao dịch thanh toán trùng lặp", HttpStatus.CONFLICT),
    PAYMENT_ORPHANED(6008, "Giao dịch thanh toán về trễ sau khi đơn đã hết hạn hoặc hủy", HttpStatus.CONFLICT),

    // Payout & 3-Day Dispute Hold
    PAYOUT_NOT_READY(6101, "Khoản thu nhập chưa hết thời hạn giữ tiền 3 ngày", HttpStatus.CONFLICT),
    PAYOUT_ALREADY_PAID(6102, "Khoản thu nhập này đã được chuyển khoản cho bảo mẫu", HttpStatus.CONFLICT),
    PAYOUT_DISPUTED(6103, "Khoản thu nhập đang bị đóng băng do có khiếu nại", HttpStatus.CONFLICT),
    DISPUTE_WINDOW_EXPIRED(6104, "Đã quá thời hạn khiếu nại 3 ngày", HttpStatus.CONFLICT),
    PAYOUT_TRANSFER_INFO_MISSING(6105, "Thiếu thông tin xác nhận chuyển khoản cho bảo mẫu", HttpStatus.BAD_REQUEST),

    // Refund
    REFUND_NOT_FOUND(6201, "Không tìm thấy yêu cầu hoàn tiền", HttpStatus.NOT_FOUND),
    REFUND_ALREADY_EXISTED(6202, "Giao dịch này đã có yêu cầu hoàn tiền", HttpStatus.CONFLICT),
    REFUND_STATUS_INVALID(6203, "Trạng thái yêu cầu hoàn tiền không hợp lệ", HttpStatus.CONFLICT),
    REFUND_BANK_INFO_MISSING(6204, "Thiếu thông tin tài khoản ngân hàng nhận hoàn tiền", HttpStatus.BAD_REQUEST);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
