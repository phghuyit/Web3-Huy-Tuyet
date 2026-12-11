package com.example.identitypetservice.mapper.pet;

import com.example.identitypetservice.dto.request.pet.PetCreateRequest;
import com.example.identitypetservice.dto.request.pet.PetUpdateRequest;
import com.example.identitypetservice.dto.response.pet.PetResponse;
import com.example.identitypetservice.model.pet.Pet;
import org.springframework.stereotype.Component;

@Component
public class PetMapper {

    public Pet toEntity(PetCreateRequest request) {
        Pet entity = new Pet();
        entity.setName(request.getName());
        entity.setBreed(request.getBreed());
        entity.setGender(request.getGender());
        entity.setIsNeutered(request.getIsNeutered());
        entity.setBirthDate(request.getBirthDate());
        entity.setWeightKg(request.getWeightKg());
        entity.setVaccinationStatus(request.getVaccinationStatus());
        entity.setMedicalNotes(request.getMedicalNotes());
        entity.setAvatarUrl(request.getAvatarUrl());
        return entity;
    }

    public void updateEntity(PetUpdateRequest request, Pet entity) {
        entity.setName(request.getName());
        entity.setBreed(request.getBreed());
        entity.setGender(request.getGender());
        entity.setIsNeutered(request.getIsNeutered());
        entity.setBirthDate(request.getBirthDate());
        entity.setWeightKg(request.getWeightKg());
        entity.setVaccinationStatus(request.getVaccinationStatus());
        entity.setMedicalNotes(request.getMedicalNotes());
        entity.setAvatarUrl(request.getAvatarUrl());
    }

    public PetResponse toResponse(Pet entity) {
        PetResponse response = new PetResponse();
        response.setId(entity.getId());
        response.setName(entity.getName());
        response.setBreed(entity.getBreed());
        response.setGender(entity.getGender());
        response.setIsNeutered(entity.getIsNeutered());
        response.setBirthDate(entity.getBirthDate());
        response.setWeightKg(entity.getWeightKg());
        response.setVaccinationStatus(entity.getVaccinationStatus());
        response.setMedicalNotes(entity.getMedicalNotes());
        response.setAvatarUrl(entity.getAvatarUrl());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());
        response.setOwnerId(entity.getOwner().getId());
        response.setAnimalCategoryId(entity.getAnimalCategory().getId());
        response.setAnimalCategoryName(entity.getAnimalCategory().getName());
        return response;
    }
}
