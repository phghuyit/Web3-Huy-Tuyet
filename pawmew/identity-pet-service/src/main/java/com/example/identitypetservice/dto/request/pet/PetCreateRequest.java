package com.example.identitypetservice.dto.request.pet;

import com.example.identitypetservice.enums.PetGender;
import com.example.identitypetservice.enums.VaccinationStatus;
import jakarta.validation.constraints.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PetCreateRequest {

    @NotNull
    String animalCategoryId;

    @NotBlank
    @Size(max = 100)
    String name;

    @Size(max = 100)
    String breed;

    PetGender gender;

    Boolean isNeutered;

    @PastOrPresent
    LocalDate birthDate;

    @Positive
    @Digits(integer = 3, fraction = 2)
    BigDecimal weightKg;

    @NotNull
    VaccinationStatus vaccinationStatus = VaccinationStatus.UNKNOWN;

    String medicalNotes;

    @Size(max = 500)
    String avatarUrl;
}
