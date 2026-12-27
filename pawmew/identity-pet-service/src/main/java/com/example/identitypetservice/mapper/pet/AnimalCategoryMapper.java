package com.example.identitypetservice.mapper.pet;

import com.example.identitypetservice.dto.request.pet.AnimalCategoryCreateRequest;
import com.example.identitypetservice.dto.request.pet.AnimalCategoryUpdateRequest;
import com.example.identitypetservice.dto.response.pet.AnimalCategoryResponse;
import com.example.identitypetservice.model.pet.AnimalCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface AnimalCategoryMapper {

    @Mapping(target = "id", ignore = true)
    AnimalCategory toEntity(AnimalCategoryCreateRequest request);

    @Mapping(target = "id", ignore = true)
    void updateEntity(AnimalCategoryUpdateRequest request, @MappingTarget AnimalCategory entity);

    AnimalCategoryResponse toResponse(AnimalCategory entity);
}
