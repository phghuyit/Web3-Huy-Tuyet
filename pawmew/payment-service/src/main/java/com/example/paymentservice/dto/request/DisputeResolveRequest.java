package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DisputeResolveRequest(
        @NotBlank String winner,
        @Size(max = 1000) String note
) {
}
