package com.example.identitypetservice.dto.response.sitter;

import com.example.identitypetservice.enums.ServiceType;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterServiceResponse {

    String id;

    String sitterId;

    String animalCategoryId;

    String animalCategoryName;

    ServiceType serviceType;

    Long basePrice;

    Integer durationMinutes;

    BigDecimal maxPetWeightKg;

    String description;

    Boolean isActive;
}
