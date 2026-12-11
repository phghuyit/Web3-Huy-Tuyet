package com.example.identitypetservice.dto.response.news;

import com.example.identitypetservice.enums.NewsStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class NewsDetailResponse {

    String id;
    String newsCategoryId;
    String newsCategoryName;
    String animalCategoryId;
    String animalCategoryName;
    String authorId;
    String authorName;
    String title;
    String slug;
    String summary;
    String thumbnailUrl;
    NewsStatus status;
    Long viewCount;
    Boolean isFeatured;
    Instant publishedAt;
    Instant createdAt;
    Instant updatedAt;
    String contentHtml;
    Instant contentUpdatedAt;
}
