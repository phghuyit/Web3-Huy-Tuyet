package com.example.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.Instant;

public record PaymentCreateRequest(
        @NotBlank String bookingId,
        @NotBlank String bookingCode,
        @NotBlank String sitterId,
        @NotNull @Positive Long amount,
        Instant linkExpiresAt
) {
}
