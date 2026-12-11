package com.example.bookingservice.dto.request.schedule;

import jakarta.validation.constraints.Min;

public record SitterScheduleUpdateRequest(
        @Min(value = 0, message = "Suc chua boarding phai >= 0")
        Integer boardingCapacity,

        @Min(value = 0, message = "Suc chua visit phai >= 0")
        Integer visitCapacity,

        Boolean isAvailable
) {
}
