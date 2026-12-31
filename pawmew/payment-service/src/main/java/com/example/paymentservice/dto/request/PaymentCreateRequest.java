package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;

// Số tiền, bảo mẫu và mã đơn lấy từ booking-service, không nhận từ client
public record PaymentCreateRequest(
        @NotBlank String bookingId
) {
}
