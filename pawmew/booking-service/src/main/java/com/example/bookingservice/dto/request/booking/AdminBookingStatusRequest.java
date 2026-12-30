package com.example.bookingservice.dto.request.booking;

import com.example.bookingservice.enums.BookingStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminBookingStatusRequest(
        @NotNull BookingStatus status,
        @NotBlank @Size(max = 1000) String reason
) {
}
