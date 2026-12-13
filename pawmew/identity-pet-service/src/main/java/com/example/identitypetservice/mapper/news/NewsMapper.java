package com.example.identitypetservice.mapper.news;

import com.example.identitypetservice.dto.request.news.NewsCreateRequest;
import com.example.identitypetservice.dto.request.news.NewsUpdateRequest;
import com.example.identitypetservice.dto.response.news.NewsDetailResponse;
import com.example.identitypetservice.dto.response.news.NewsResponse;
import com.example.identitypetservice.model.news.News;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring")
public interface NewsMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "viewCount", ignore = true)
    @Mapping(target = "publishedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "newsCategory", ignore = true)
    @Mapping(target = "animalCategory", ignore = true)
    @Mapping(target = "author", ignore = true)
    @Mapping(target = "content", ignore = true)
    @Mapping(target = "status", defaultValue = "DRAFT")
    @Mapping(target = "isFeatured", defaultValue = "false")
    News toEntity(NewsCreateRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "viewCount", ignore = true)
    @Mapping(target = "publishedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "newsCategory", ignore = true)
    @Mapping(target = "animalCategory", ignore = true)
    @Mapping(target = "author", ignore = true)
    @Mapping(target = "content", ignore = true)
    void updateEntity(@MappingTarget News entity, NewsUpdateRequest request);

    @Mapping(source = "newsCategory.id", target = "newsCategoryId")
    @Mapping(source = "newsCategory.name", target = "newsCategoryName")
    @Mapping(source = "animalCategory.id", target = "animalCategoryId")
    @Mapping(source = "animalCategory.name", target = "animalCategoryName")
    @Mapping(source = "author.id", target = "authorId")
    @Mapping(source = "author.fullName", target = "authorName")
    NewsResponse toResponse(News entity);

    List<NewsResponse> toResponseList(List<News> entities);

    @Mapping(source = "newsCategory.id", target = "newsCategoryId")
    @Mapping(source = "newsCategory.name", target = "newsCategoryName")
    @Mapping(source = "animalCategory.id", target = "animalCategoryId")
    @Mapping(source = "animalCategory.name", target = "animalCategoryName")
    @Mapping(source = "author.id", target = "authorId")
    @Mapping(source = "author.fullName", target = "authorName")
    @Mapping(source = "content.contentHtml", target = "contentHtml")
    @Mapping(source = "content.updatedAt", target = "contentUpdatedAt")
    NewsDetailResponse toDetailResponse(News entity);
}
