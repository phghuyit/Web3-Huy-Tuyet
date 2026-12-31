package com.example.paymentservice.exception;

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

    PAYMENT_NOT_FOUND(6001, "Payment transaction not found", HttpStatus.NOT_FOUND),
    PAYMENT_ALREADY_PAID(6002, "Booking has already been paid", HttpStatus.CONFLICT),
    PAYMENT_LINK_EXPIRED(6003, "Payment link has expired", HttpStatus.GONE),
    PAYMENT_SIGNATURE_INVALID(6004, "Invalid VNPay signature", HttpStatus.BAD_REQUEST),
    PAYMENT_AMOUNT_MISMATCH(6005, "Payment amount does not match booking total", HttpStatus.BAD_REQUEST),
    PAYMENT_STATUS_INVALID(6006, "Invalid payment transaction status", HttpStatus.CONFLICT),
    PAYMENT_DUPLICATE(6007, "Duplicate payment transaction detected", HttpStatus.CONFLICT),
    PAYMENT_ORPHANED(6008, "Payment received after booking expired or was cancelled", HttpStatus.CONFLICT),
    PAYMENT_BOOKING_NOT_PAYABLE(6009, "Booking is not awaiting payment or its payment deadline has passed", HttpStatus.CONFLICT),
    PAYMENT_BOOKING_NOT_FOUND(6010, "Booking to pay for was not found", HttpStatus.NOT_FOUND),
    BOOKING_SERVICE_UNAVAILABLE(6011, "Booking service is unavailable", HttpStatus.SERVICE_UNAVAILABLE),
    PAYMENT_GATEWAY_NOT_CONFIGURED(6012, "VNPay is not configured", HttpStatus.SERVICE_UNAVAILABLE),

    PAYOUT_NOT_READY(6101, "Payout is still within the 3-day holding period", HttpStatus.CONFLICT),
    PAYOUT_ALREADY_PAID(6102, "Payout has already been transferred to the sitter", HttpStatus.CONFLICT),
    PAYOUT_DISPUTED(6103, "Payout is frozen due to an open dispute", HttpStatus.CONFLICT),
    DISPUTE_WINDOW_EXPIRED(6104, "The 3-day dispute window has expired", HttpStatus.CONFLICT),
    PAYOUT_TRANSFER_INFO_MISSING(6105, "Missing sitter payout transfer confirmation details", HttpStatus.BAD_REQUEST),

    REFUND_NOT_FOUND(6201, "Refund request not found", HttpStatus.NOT_FOUND),
    REFUND_ALREADY_EXISTED(6202, "Refund request already exists for this transaction", HttpStatus.CONFLICT),
    REFUND_STATUS_INVALID(6203, "Invalid refund request status", HttpStatus.CONFLICT),
    REFUND_BANK_INFO_MISSING(6204, "Missing bank account details for refund", HttpStatus.BAD_REQUEST);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
