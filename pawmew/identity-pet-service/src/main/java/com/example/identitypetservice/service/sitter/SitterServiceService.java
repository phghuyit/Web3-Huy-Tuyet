package com.example.identitypetservice.service.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterServiceCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterServiceResponse;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.sitter.SitterServiceMapper;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.sitter.SitterService;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.sitter.SitterProfileRepository;
import com.example.identitypetservice.repository.sitter.SitterServiceRepository;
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
public class SitterServiceService {

    SitterServiceRepository sitterServiceRepository;
    SitterProfileRepository sitterProfileRepository;
    AnimalCategoryRepository animalCategoryRepository;
    UserRepository userRepository;
    SitterServiceMapper sitterServiceMapper;

    @Transactional
    public SitterServiceResponse create(@NotNull String sitterId,
                                        @NotNull @Valid SitterServiceCreateRequest request) {
        SitterProfile sitter = findSitter(sitterId);
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        checkActive(category);
        if (sitterServiceRepository.existsBySitter_UserIdAndAnimalCategory_IdAndServiceType(
                sitterId, category.getId(), request.getServiceType())) {
            throw new AppException(ErrorCode.SITTER_SERVICE_EXISTED);
        }
        SitterService service = sitterServiceMapper.toEntity(request);
        service.setSitter(sitter);
        service.setAnimalCategory(category);
        return sitterServiceMapper.toResponse(sitterServiceRepository.saveAndFlush(service));
    }

    public List<SitterServiceResponse> getAll(@NotNull String sitterId) {
        return sitterServiceRepository.findAllBySitter_UserId(sitterId).stream()
                .map(sitterServiceMapper::toResponse)
                .toList();
    }

    public SitterServiceResponse getById(@NotNull String id) {
        SitterService service = sitterServiceRepository.findById(id).orElseThrow(() ->
                new AppException(ErrorCode.SITTER_SERVICE_NOT_FOUND));
        return sitterServiceMapper.toResponse(service);
    }

    @Transactional
    public SitterServiceResponse update(@NotNull String sitterId, @NotNull String id,
                                        @NotNull @Valid SitterServiceUpdateRequest request) {
        findSitter(sitterId);
        SitterService service = findOwnedService(sitterId, id);
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        if (!category.getId().equals(service.getAnimalCategory().getId())
                || Boolean.TRUE.equals(request.getIsActive())) {
            checkActive(category);
        }
        if (sitterServiceRepository.existsBySitter_UserIdAndAnimalCategory_IdAndServiceTypeAndIdNot(
                sitterId, category.getId(), request.getServiceType(), id)) {
            throw new AppException(ErrorCode.SITTER_SERVICE_EXISTED);
        }
        sitterServiceMapper.updateEntity(request, service);
        service.setAnimalCategory(category);
        return sitterServiceMapper.toResponse(sitterServiceRepository.saveAndFlush(service));
    }

    @Transactional
    public void delete(@NotNull String sitterId, @NotNull String id) {
        sitterServiceRepository.delete(findOwnedService(sitterId, id));
    }

    private SitterService findOwnedService(String sitterId, String id) {
        return sitterServiceRepository.findByIdAndSitter_UserId(id, sitterId).orElseThrow(() ->
                new AppException(ErrorCode.SITTER_SERVICE_NOT_FOUND));
    }

    private SitterProfile findSitter(String sitterId) {
        User user = userRepository.findById(sitterId).orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_INACTIVE);
        }
        return sitterProfileRepository.findById(sitterId).orElseThrow(() ->
                new AppException(ErrorCode.SITTER_PROFILE_NOT_FOUND));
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
