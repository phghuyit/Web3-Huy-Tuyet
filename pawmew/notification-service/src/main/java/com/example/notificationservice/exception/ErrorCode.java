package com.example.notificationservice.exception;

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

    // Notification
    NOTIFICATION_NOT_FOUND(7001, "Không tìm thấy thông báo", HttpStatus.NOT_FOUND),
    NOTIFICATION_RECIPIENT_NOT_FOUND(7002, "Không tìm thấy thông báo trong hộp thư người dùng", HttpStatus.NOT_FOUND),
    NOTIFICATION_DUPLICATE_EVENT(7003, "Sự kiện thông báo đã được xử lý trước đó", HttpStatus.CONFLICT),
    NOTIFICATION_ALREADY_READ(7004, "Thông báo đã được đánh dấu là đã đọc", HttpStatus.CONFLICT);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
