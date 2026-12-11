package com.example.identitypetservice.dto.response.pet;

import java.time.Instant;
import java.time.LocalDate;
import java.math.BigDecimal;
import com.example.identitypetservice.enums.PetGender;
import com.example.identitypetservice.enums.VaccinationStatus;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PetResponse {

    private String id;

    private String ownerId;

    private String animalCategoryId;

    private String animalCategoryName;

    private String name;

    private String breed;

    private PetGender gender;

    private Boolean isNeutered;

    private LocalDate birthDate;

    private BigDecimal weightKg;

    private VaccinationStatus vaccinationStatus;

    private String medicalNotes;

    private String avatarUrl;

    private Instant createdAt;

    private Instant updatedAt;
}
