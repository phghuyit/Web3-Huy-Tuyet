package com.example.identitypetservice.dto.response.sitter;

import java.math.BigDecimal;
import com.example.identitypetservice.enums.ServiceType;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SitterServiceResponse {

    private String id;

    private String sitterId;

    private String animalCategoryId;

    private String animalCategoryName;

    private ServiceType serviceType;

    private Long basePrice;

    private Integer durationMinutes;

    private BigDecimal maxPetWeightKg;

    private String description;

    private Boolean isActive;
}
