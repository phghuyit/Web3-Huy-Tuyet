package com.example.identitypetservice.dto.request.news;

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
public class NewsCategoryUpdateRequest {

    @Size(max = 120)
    String name;

    @Size(max = 150)
    String slug;

    String description;

    Integer displayOrder;

    Boolean isActive;
}
