package com.example.identitypetservice.dto.request.pet;

import jakarta.validation.constraints.*;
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
public class PetCreateRequest {

    @NotNull
    private String animalCategoryId;

    @NotBlank
    @Size(max = 100)
    private String name;

    @Size(max = 100)
    private String breed;

    private PetGender gender;

    private Boolean isNeutered;

    @PastOrPresent
    private LocalDate birthDate;

    @Positive
    @Digits(integer = 3, fraction = 2)
    private BigDecimal weightKg;

    @NotNull
    private VaccinationStatus vaccinationStatus = VaccinationStatus.UNKNOWN;

    private String medicalNotes;

    @Size(max = 500)
    private String avatarUrl;
}
