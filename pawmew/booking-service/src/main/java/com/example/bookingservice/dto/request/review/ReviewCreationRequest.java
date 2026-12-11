package com.example.bookingservice.dto.request.review;

import com.example.bookingservice.model.Booking;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReviewCreationRequest(
        @NotBlank String bookingId,
        @NotBlank String reviewerId,
        @NotNull
        @Min(value = 1, message = "Vui long danh gia thap nhat 1 sao")
        @Max(value = 5, message = "Vui long danh gia cao nhat 5 sao")
        Integer rating,
        String comment
) {
}
