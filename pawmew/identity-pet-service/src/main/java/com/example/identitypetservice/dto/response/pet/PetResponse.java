package com.example.identitypetservice.dto.response.pet;

import com.example.identitypetservice.enums.PetGender;
import com.example.identitypetservice.enums.VaccinationStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PetResponse {

    String id;

    String ownerId;

    String animalCategoryId;

    String animalCategoryName;

    String name;

    String breed;

    PetGender gender;

    Boolean isNeutered;

    LocalDate birthDate;

    BigDecimal weightKg;

    VaccinationStatus vaccinationStatus;

    String medicalNotes;

    String avatarUrl;

    Instant createdAt;

    Instant updatedAt;
}
