package com.example.bookingservice.dto.client;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class PetClientResponse {
    private String id;

    private String ownerId;

    private String animalCategoryId;

    private String animalCategoryName;

    private String name;

    private String breed;

    private String gender;

    private Boolean isNeutered;

    private LocalDate birthDate;

    private BigDecimal weightKg;

    private String vaccinationStatus;

    private String medicalNotes;

    private String avatarUrl;

    private Instant createdAt;

    private Instant updatedAt;
}
