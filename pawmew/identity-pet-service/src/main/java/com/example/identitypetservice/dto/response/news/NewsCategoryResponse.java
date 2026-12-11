package com.example.identitypetservice.dto.response.news;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class NewsCategoryResponse {

    String id;
    String name;
    String slug;
    String description;
    Integer displayOrder;
    Boolean isActive;
}
