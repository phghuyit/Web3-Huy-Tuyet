package com.example.bookingservice.dto.client.sitter;

import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterServiceClientResponse {
    String id;

    String sitterId;

    String animalCategoryId;

    String animalCategoryName;

    String serviceType;

    Long basePrice;

    Integer durationMinutes;

    BigDecimal maxPetWeightKg;

    String description;

    Boolean isActive;
}
