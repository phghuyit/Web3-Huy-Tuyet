package com.example.bookingservice.dto.client;

import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PetClientResponse {
    String id;

    String ownerId;

    String animalCategoryId;

    String animalCategoryName;

    String name;

    String breed;

    String gender;

    Boolean isNeutered;

    LocalDate birthDate;

    BigDecimal weightKg;

    String vaccinationStatus;

    String medicalNotes;

    String avatarUrl;

    Instant createdAt;

    Instant updatedAt;
}
