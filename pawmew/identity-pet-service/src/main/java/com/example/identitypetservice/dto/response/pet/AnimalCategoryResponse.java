package com.example.identitypetservice.dto.response.pet;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AnimalCategoryResponse {

    String id;

    String name;

    String slug;

    String iconUrl;

    String description;

    Integer displayOrder;

    Boolean isActive;
}
