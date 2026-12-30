package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RefundFailRequest(
        @NotBlank @Size(max = 1000) String failureReason
) {
}
