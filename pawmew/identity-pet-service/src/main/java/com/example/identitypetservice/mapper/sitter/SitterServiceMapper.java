package com.example.identitypetservice.mapper.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterServiceCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterServiceResponse;
import com.example.identitypetservice.model.sitter.SitterService;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface SitterServiceMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "sitter", ignore = true)
    @Mapping(target = "animalCategory", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    SitterService toEntity(SitterServiceCreateRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "sitter", ignore = true)
    @Mapping(target = "animalCategory", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    void updateEntity(SitterServiceUpdateRequest request, @MappingTarget SitterService entity);

    @Mapping(source = "sitter.userId", target = "sitterId")
    @Mapping(source = "animalCategory.id", target = "animalCategoryId")
    @Mapping(source = "animalCategory.name", target = "animalCategoryName")
    SitterServiceResponse toResponse(SitterService entity);
}
