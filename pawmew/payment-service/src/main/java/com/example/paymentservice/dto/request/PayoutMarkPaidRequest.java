package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record PayoutMarkPaidRequest(
        @NotEmpty List<@NotBlank String> paymentIds,
        @NotBlank @Size(max = 100) String transferRef
) {
}
