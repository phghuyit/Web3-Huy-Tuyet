package com.example.bookingservice.dto.request.schedule;

import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;

@Validated
public record SitterScheduleUpdateRequest(
        @Min(value = 0, message = "Sức chứa boarding phải >= 0")
        Integer boardingCapacity,

        @Min(value = 0, message = "Sức chứa visit phải >= 0")
        Integer visitCapacity,

        Boolean isAvailable
) {
}
