package com.example.notificationservice.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Uncategorized system error", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Invalid error key", HttpStatus.BAD_REQUEST),
    INVALID_INPUT(1002, "Invalid input data", HttpStatus.BAD_REQUEST),
    UNAUTHENTICATED(1003, "Unauthenticated or invalid credentials", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1004, "You do not have permission to perform this action", HttpStatus.FORBIDDEN),

    NOTIFICATION_NOT_FOUND(7001, "Notification not found", HttpStatus.NOT_FOUND),
    NOTIFICATION_RECIPIENT_NOT_FOUND(7002, "Notification not found in user inbox", HttpStatus.NOT_FOUND),
    NOTIFICATION_DUPLICATE_EVENT(7003, "Notification event has already been processed", HttpStatus.CONFLICT),
    NOTIFICATION_ALREADY_READ(7004, "Notification has already been marked as read", HttpStatus.CONFLICT);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
