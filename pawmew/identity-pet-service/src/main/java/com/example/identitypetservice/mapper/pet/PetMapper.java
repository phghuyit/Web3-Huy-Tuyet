package com.example.identitypetservice.mapper.pet;

import com.example.identitypetservice.dto.request.pet.PetCreateRequest;
import com.example.identitypetservice.dto.request.pet.PetUpdateRequest;
import com.example.identitypetservice.dto.response.pet.PetResponse;
import com.example.identitypetservice.model.pet.Pet;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface PetMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "owner", ignore = true)
    @Mapping(target = "animalCategory", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    Pet toEntity(PetCreateRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "owner", ignore = true)
    @Mapping(target = "animalCategory", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    void updateEntity(PetUpdateRequest request, @MappingTarget Pet entity);

    @Mapping(source = "owner.id", target = "ownerId")
    @Mapping(source = "animalCategory.id", target = "animalCategoryId")
    @Mapping(source = "animalCategory.name", target = "animalCategoryName")
    PetResponse toResponse(Pet entity);
}
