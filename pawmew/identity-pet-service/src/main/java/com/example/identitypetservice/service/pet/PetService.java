package com.example.identitypetservice.service.pet;

import com.example.identitypetservice.dto.request.pet.PetCreateRequest;
import com.example.identitypetservice.dto.request.pet.PetUpdateRequest;
import com.example.identitypetservice.dto.response.pet.PetResponse;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.pet.PetMapper;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.pet.Pet;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.pet.PetRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import java.util.List;

@Service
@Validated
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PetService {

    PetRepository petRepository;
    UserRepository userRepository;
    AnimalCategoryRepository animalCategoryRepository;
    PetMapper petMapper;

    @Transactional
    public PetResponse create(@NotNull String ownerId, @NotNull @Valid PetCreateRequest request) {
        User owner = userRepository.findById(ownerId).orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED));
        if (owner.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_INACTIVE);
        }
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        checkActive(category);
        Pet pet = petMapper.toEntity(request);
        pet.setOwner(owner);
        pet.setAnimalCategory(category);
        return petMapper.toResponse(petRepository.saveAndFlush(pet));
    }

    public List<PetResponse> getAll(@NotNull String ownerId) {
        return petRepository.findAllByOwner_Id(ownerId).stream()
                .map(petMapper::toResponse)
                .toList();
    }

    public PetResponse getById(@NotNull String ownerId, @NotNull String id) {
        return petMapper.toResponse(findPet(ownerId, id));
    }

    @Transactional
    public PetResponse update(@NotNull String ownerId, @NotNull String id, @NotNull @Valid PetUpdateRequest request) {
        Pet pet = findPet(ownerId, id);
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        if (!category.getId().equals(pet.getAnimalCategory().getId())) {
            checkActive(category);
        }
        petMapper.updateEntity(request, pet);
        pet.setAnimalCategory(category);
        return petMapper.toResponse(petRepository.saveAndFlush(pet));
    }

    @Transactional
    public void delete(@NotNull String ownerId, @NotNull String id) {
        petRepository.delete(findPet(ownerId, id));
    }

    private Pet findPet(String ownerId, String id) {
        return petRepository.findByIdAndOwner_Id(id, ownerId).orElseThrow(() ->
                new AppException(ErrorCode.PET_NOT_FOUND));
    }

    private AnimalCategory findCategory(String id) {
        return animalCategoryRepository.findById(id).orElseThrow(() ->
                new AppException(ErrorCode.ANIMAL_CATEGORY_NOT_FOUND));
    }

    private void checkActive(AnimalCategory category) {
        if (!Boolean.TRUE.equals(category.getIsActive())) {
            throw new AppException(ErrorCode.ANIMAL_CATEGORY_INACTIVE);
        }
    }
}
