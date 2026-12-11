package com.example.identitypetservice.dto.request.pet;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.math.BigDecimal;
import com.example.identitypetservice.enums.PetGender;
import com.example.identitypetservice.enums.VaccinationStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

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
