package com.example.bookingservice.exception;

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

    BOOKING_NOT_FOUND(5001, "Booking not found", HttpStatus.NOT_FOUND),
    BOOKING_STATUS_INVALID(5002, "Invalid booking status", HttpStatus.CONFLICT),
    BOOKING_SERVICE_UNAVAILABLE(5003, "No available service found", HttpStatus.BAD_REQUEST),
    BOOKING_SELF_BOOKING_NOT_ALLOWED(5004, "Cannot book your own service", HttpStatus.BAD_REQUEST),
    BOOKING_TIME_RANGE_INVALID(5005, "Invalid booking time range", HttpStatus.BAD_REQUEST),
    BOOKING_DEADLINE_EXPIRED(5006, "Booking processing deadline has expired", HttpStatus.CONFLICT),
    BOOKING_CANCEL_NOT_ALLOWED(5007, "Cannot cancel booking in its current status", HttpStatus.CONFLICT),
    BOOKING_REFUND_UNAVAILABLE(5009, "Cannot create the refund right now, booking was not cancelled", HttpStatus.SERVICE_UNAVAILABLE),
    BOOKING_SITTER_FORBIDDEN(5008, "Sitter does not have permission for this booking", HttpStatus.FORBIDDEN),

    SCHEDULE_NOT_FOUND(5101, "Schedule not found", HttpStatus.NOT_FOUND),
    SCHEDULE_EXISTED(5102, "Schedule already exists for this date", HttpStatus.CONFLICT),
    SCHEDULE_CAPACITY_INVALID(5103, "Invalid service capacity", HttpStatus.BAD_REQUEST),
    SCHEDULE_UNAVAILABLE(5104, "Schedule is unavailable", HttpStatus.CONFLICT),
    SCHEDULE_BOARDING_FULL(5105, "No remaining boarding capacity", HttpStatus.CONFLICT),
    SCHEDULE_VISIT_FULL(5106, "No remaining visit capacity", HttpStatus.CONFLICT),
    SCHEDULE_HAS_BOOKINGS(5107, "Cannot delete schedule with existing bookings", HttpStatus.CONFLICT),
    SCHEDULE_MISMATCH(5108, "Schedule count does not match booking date range", HttpStatus.CONFLICT),
    SCHEDULE_DATE_RANGE_INVALID(5109, "Start date cannot be after end date", HttpStatus.BAD_REQUEST),

    REVIEW_NOT_FOUND(5201, "Review not found", HttpStatus.NOT_FOUND),
    REVIEW_EXISTED(5202, "Booking has already been reviewed", HttpStatus.CONFLICT),
    REVIEW_NOT_ALLOWED(5203, "Only completed bookings can be reviewed", HttpStatus.CONFLICT),
    REVIEW_SELF_NOT_ALLOWED(5204, "Cannot review yourself", HttpStatus.BAD_REQUEST),

    CARE_LOG_NOT_FOUND(5301, "Care log not found", HttpStatus.NOT_FOUND),
    CARE_LOG_NOT_ALLOWED(5302, "Care logs can only be added while booking is in progress", HttpStatus.CONFLICT);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
