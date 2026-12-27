package com.example.identitypetservice.dto.request.sitter;

import com.example.identitypetservice.enums.ServiceType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.*;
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
public class SitterServiceCreateRequest {

    @NotNull
    String animalCategoryId;

    @NotNull
    ServiceType serviceType;

    @NotNull
    @Positive
    Long basePrice;

    @Min(15)
    @Max(480)
    Integer durationMinutes;

    @Positive
    @Digits(integer = 3, fraction = 2)
    BigDecimal maxPetWeightKg;

    String description;

    @NotNull
    Boolean isActive = true;

    @JsonIgnore
    @AssertTrue(message = "BOARDING must omit durationMinutes; other service types must provide it")
    public boolean isDurationValid() {
        if (serviceType == null) {
            return true;
        }
        return serviceType == ServiceType.BOARDING
                ? durationMinutes == null
                : durationMinutes != null;
    }

}
