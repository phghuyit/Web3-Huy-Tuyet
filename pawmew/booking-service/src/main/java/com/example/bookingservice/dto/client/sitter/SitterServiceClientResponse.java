package com.example.bookingservice.dto.client.sitter;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
@Getter
@Setter
@NoArgsConstructor
public class SitterServiceClientResponse {
    private String id;

    private String sitterId;

    private String animalCategoryId;

    private String animalCategoryName;

    private String serviceType;

    private Long basePrice;

    private Integer durationMinutes;

    private BigDecimal maxPetWeightKg;

    private String description;

    private Boolean isActive;
}
