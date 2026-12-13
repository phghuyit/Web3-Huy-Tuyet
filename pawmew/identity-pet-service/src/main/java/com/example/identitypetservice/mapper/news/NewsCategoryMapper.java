package com.example.identitypetservice.mapper.news;

import com.example.identitypetservice.dto.request.news.NewsCategoryCreateRequest;
import com.example.identitypetservice.dto.request.news.NewsCategoryUpdateRequest;
import com.example.identitypetservice.dto.response.news.NewsCategoryResponse;
import com.example.identitypetservice.model.news.NewsCategory;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring")
public interface NewsCategoryMapper {

    @Mapping(target = "id", ignore = true)
    NewsCategory toEntity(NewsCategoryCreateRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    void updateEntity(@MappingTarget NewsCategory entity, NewsCategoryUpdateRequest request);

    NewsCategoryResponse toResponse(NewsCategory entity);

    List<NewsCategoryResponse> toResponseList(List<NewsCategory> entities);
}
