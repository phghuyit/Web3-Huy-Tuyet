package com.example.bookingservice.dto.request.carelog;

import com.example.bookingservice.enums.CareActivityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record JobCareLogCreateRequest(
        String petId,
        @NotNull CareActivityType activityType,
        @NotBlank String description,
        List<@NotBlank String> mediaUrls
) {
}
