package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RefundReopenRequest(
        @NotBlank @Size(max = 255) String refundBankInfo
) {
}
