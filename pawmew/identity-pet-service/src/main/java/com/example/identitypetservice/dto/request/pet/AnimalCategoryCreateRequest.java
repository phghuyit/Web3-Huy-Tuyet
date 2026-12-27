package com.example.identitypetservice.dto.request.pet;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AnimalCategoryCreateRequest {

    @NotBlank
    @Size(max = 100)
    String name;

    @NotBlank
    @Size(max = 120)
    String slug;

    @Size(max = 255)
    String iconUrl;

    String description;

    @NotNull
    Integer displayOrder = 0;

    @NotNull
    Boolean isActive = true;
}
