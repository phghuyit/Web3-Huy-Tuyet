package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DisputeCreateRequest(
        @NotBlank String paymentId,
        @NotBlank @Size(max = 1000) String reason
) {
}
