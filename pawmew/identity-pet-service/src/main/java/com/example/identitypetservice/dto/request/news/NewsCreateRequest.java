package com.example.identitypetservice.dto.request.news;

import com.example.identitypetservice.enums.NewsStatus;
import jakarta.validation.constraints.NotBlank;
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
public class NewsCreateRequest {

    @NotBlank
    String newsCategoryId;

    String animalCategoryId;

    @NotBlank
    String authorId;

    @NotBlank
    @Size(max = 255)
    String title;

    @NotBlank
    @Size(max = 280)
    String slug;

    @Size(max = 500)
    String summary;

    @Size(max = 500)
    String thumbnailUrl;

    NewsStatus status = NewsStatus.DRAFT;

    Boolean isFeatured = false;

    @NotBlank
    String contentHtml;
}
