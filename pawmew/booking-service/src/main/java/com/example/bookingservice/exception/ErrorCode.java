package com.example.bookingservice.exception;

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

    BOOKING_NOT_FOUND(5001, "Không tìm thấy đơn đặt lịch", HttpStatus.NOT_FOUND),
    BOOKING_STATUS_INVALID(5002, "Trạng thái đơn đặt lịch không phù hợp", HttpStatus.CONFLICT),
    BOOKING_SERVICE_UNAVAILABLE(5003, "Không tìm thấy dịch vụ khả dụng", HttpStatus.BAD_REQUEST),
    BOOKING_SELF_BOOKING_NOT_ALLOWED(5004, "Không thể tự đặt dịch vụ của chính mình", HttpStatus.BAD_REQUEST),
    BOOKING_TIME_RANGE_INVALID(5005, "Khoảng thời gian đặt dịch vụ không hợp lệ", HttpStatus.BAD_REQUEST),
    BOOKING_DEADLINE_EXPIRED(5006, "Đơn đặt lịch đã quá thời hạn xử lý", HttpStatus.CONFLICT),
    BOOKING_CANCEL_NOT_ALLOWED(5007, "Không thể hủy đơn ở trạng thái hiện tại", HttpStatus.CONFLICT),
    BOOKING_SITTER_FORBIDDEN(5008, "Bảo mẫu không có quyền thao tác với đơn đặt lịch này", HttpStatus.FORBIDDEN),

    SCHEDULE_NOT_FOUND(5101, "Không tìm thấy lịch rảnh", HttpStatus.NOT_FOUND),
    SCHEDULE_EXISTED(5102, "Lịch rảnh cho ngày này đã tồn tại", HttpStatus.CONFLICT),
    SCHEDULE_CAPACITY_INVALID(5103, "Sức chứa nhận dịch vụ không hợp lệ", HttpStatus.BAD_REQUEST),
    SCHEDULE_UNAVAILABLE(5104, "Lịch rảnh không khả dụng", HttpStatus.CONFLICT),
    SCHEDULE_BOARDING_FULL(5105, "Không còn khả năng nhận dịch vụ tại nhà", HttpStatus.CONFLICT),
    SCHEDULE_VISIT_FULL(5106, "Không còn khả năng nhận dịch vụ đến tận nơi", HttpStatus.CONFLICT),
    SCHEDULE_HAS_BOOKINGS(5107, "Không thể xóa lịch rảnh đã có khách đặt", HttpStatus.CONFLICT),
    SCHEDULE_MISMATCH(5108, "Số lượng lịch rảnh không khớp với khoảng ngày đặt lịch", HttpStatus.CONFLICT),
    SCHEDULE_DATE_RANGE_INVALID(5109, "Ngày bắt đầu tìm kiếm không được sau ngày kết thúc", HttpStatus.BAD_REQUEST),

    REVIEW_NOT_FOUND(5201, "Không tìm thấy đánh giá", HttpStatus.NOT_FOUND),
    REVIEW_EXISTED(5202, "Đơn đặt lịch này đã được đánh giá", HttpStatus.CONFLICT),
    REVIEW_NOT_ALLOWED(5203, "Chỉ có thể đánh giá đơn đặt lịch đã hoàn thành", HttpStatus.CONFLICT),
    REVIEW_SELF_NOT_ALLOWED(5204, "Không thể tự đánh giá chính mình", HttpStatus.BAD_REQUEST),

    CARE_LOG_NOT_FOUND(5301, "Không tìm thấy nhật ký chăm sóc", HttpStatus.NOT_FOUND),
    CARE_LOG_NOT_ALLOWED(5302, "Chỉ có thể ghi nhật ký khi đơn đang thực hiện", HttpStatus.CONFLICT);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
