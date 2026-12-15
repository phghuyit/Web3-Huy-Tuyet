package com.example.identitypetservice.service.pet;

import com.example.identitypetservice.dto.request.pet.PetCreateRequest;
import com.example.identitypetservice.dto.request.pet.PetUpdateRequest;
import com.example.identitypetservice.dto.response.pet.PetResponse;
import com.example.identitypetservice.mapper.pet.PetMapper;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.pet.Pet;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.pet.PetRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.ArrayList;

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

    // Thêm (ownerId lấy từ tài khoản đã xác thực)
    @Transactional
    public PetResponse create(@NotNull String ownerId, @NotNull @Valid PetCreateRequest request) {
        User owner = userRepository.findById(ownerId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chủ thú cưng"));
        if (owner.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản không hoạt động");
        }
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        checkActive(category);
        Pet pet = petMapper.toEntity(request);
        pet.setOwner(owner);
        pet.setAnimalCategory(category);
        return petMapper.toResponse(petRepository.saveAndFlush(pet));
    }

    // Xem tất cả thú cưng của một chủ
    public List<PetResponse> getAll(@NotNull String ownerId) {
        List<PetResponse> responses = new ArrayList<>();
        for (Pet pet : petRepository.findAllByOwner_Id(ownerId)) {
            responses.add(petMapper.toResponse(pet));
        }
        return responses;
    }

    // Xem chi tiết
    public PetResponse getById(@NotNull String ownerId, @NotNull String id) {
        return petMapper.toResponse(findPet(ownerId, id));
    }

    // Sửa
    @Transactional
    public PetResponse update(@NotNull String ownerId, @NotNull String id, @NotNull @Valid PetUpdateRequest request) {
        Pet pet = findPet(ownerId, id);
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        // Cho phép sửa pet cũ khi danh mục bị tắt; chỉ chặn chuyển sang danh mục tắt.
        if (!category.getId().equals(pet.getAnimalCategory().getId())) {
            checkActive(category);
        }
        petMapper.updateEntity(request, pet);
        pet.setAnimalCategory(category);
        return petMapper.toResponse(petRepository.saveAndFlush(pet));
    }

    // Xóa mềm
    @Transactional
    public void delete(@NotNull String ownerId, @NotNull String id) {
        petRepository.delete(findPet(ownerId, id));
    }

    // Các hàm hỗ trợ kiểm tra dữ liệu
    private Pet findPet(String ownerId, String id) {
        return petRepository.findByIdAndOwner_Id(id, ownerId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thú cưng của bạn"));
    }

    private AnimalCategory findCategory(String id) {
        return animalCategoryRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy danh mục loài"));
    }

    private void checkActive(AnimalCategory category) {
        if (!Boolean.TRUE.equals(category.getIsActive())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Danh mục loài đã ngừng hoạt động");
        }
    }
}
