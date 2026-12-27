package com.example.identitypetservice.service.pet;

import com.example.identitypetservice.dto.request.pet.AnimalCategoryCreateRequest;
import com.example.identitypetservice.dto.request.pet.AnimalCategoryUpdateRequest;
import com.example.identitypetservice.dto.response.pet.AnimalCategoryResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.pet.AnimalCategoryMapper;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import java.util.ArrayList;
import java.util.List;

@Service
@Validated
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AnimalCategoryService {

    AnimalCategoryRepository animalCategoryRepository;
    AnimalCategoryMapper animalCategoryMapper;

    @Transactional
    public AnimalCategoryResponse create(@NotNull @Valid AnimalCategoryCreateRequest request) {
        if (animalCategoryRepository.existsBySlug(request.getSlug())) {
            throw new AppException(ErrorCode.ANIMAL_CATEGORY_EXISTED);
        }
        AnimalCategory category = animalCategoryMapper.toEntity(request);
        return animalCategoryMapper.toResponse(animalCategoryRepository.saveAndFlush(category));
    }

    public List<AnimalCategoryResponse> getAll() {
        return animalCategoryRepository.findAll(Sort.by("displayOrder")).stream()
                .map(animalCategoryMapper::toResponse)
                .toList();
    }

    public List<AnimalCategoryResponse> getActive() {
        List<AnimalCategoryResponse> responses = new ArrayList<>();
        for (AnimalCategory category : animalCategoryRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc()) {
            responses.add(animalCategoryMapper.toResponse(category));
        }
        return responses;
    }

    public AnimalCategoryResponse getById(@NotNull String id) {
        return animalCategoryMapper.toResponse(findCategory(id));
    }

    @Transactional
    public AnimalCategoryResponse update(@NotNull String id, @NotNull @Valid AnimalCategoryUpdateRequest request) {
        AnimalCategory category = findCategory(id);
        if (animalCategoryRepository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new AppException(ErrorCode.ANIMAL_CATEGORY_EXISTED);
        }
        animalCategoryMapper.updateEntity(request, category);
        return animalCategoryMapper.toResponse(animalCategoryRepository.saveAndFlush(category));
    }

    @Transactional
    public void delete(@NotNull String id) {
        AnimalCategory category = findCategory(id);
        category.setIsActive(false);
        animalCategoryRepository.save(category);
    }

    private AnimalCategory findCategory(String id) {
        return animalCategoryRepository.findById(id).orElseThrow(() ->
                new AppException(ErrorCode.ANIMAL_CATEGORY_NOT_FOUND));
    }
}
