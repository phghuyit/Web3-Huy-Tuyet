package com.example.identitypetservice.service.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterServiceCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterServiceResponse;
import com.example.identitypetservice.mapper.sitter.SitterServiceMapper;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.sitter.SitterService;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.sitter.SitterProfileRepository;
import com.example.identitypetservice.repository.sitter.SitterServiceRepository;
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
public class SitterServiceService {

    SitterServiceRepository sitterServiceRepository;
    SitterProfileRepository sitterProfileRepository;
    AnimalCategoryRepository animalCategoryRepository;
    UserRepository userRepository;
    SitterServiceMapper sitterServiceMapper;

    // Thêm (sitterId lấy từ tài khoản đã xác thực)
    @Transactional
    public SitterServiceResponse create(@NotNull String sitterId,
                                        @NotNull @Valid SitterServiceCreateRequest request) {
        SitterProfile sitter = findSitter(sitterId);
        AnimalCategory category = findCategory(request.getAnimalCategoryId());
        checkActive(category);
        if (sitterServiceRepository.existsBySitter_UserIdAndAnimalCategory_IdAndServiceType(
                sitterId, category.getId(), request.getServiceType())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Dịch vụ cho loài này đã tồn tại");
        }
        SitterService service = sitterServiceMapper.toEntity(request);
        service.setSitter(sitter);
        service.setAnimalCategory(category);
        return sitterServiceMapper.toResponse(sitterServiceRepository.saveAndFlush(service));
    }

    // Xem tất cả dịch vụ của một người chăm
    public List<SitterServiceResponse> getAll(@NotNull String sitterId) {
        List<SitterServiceResponse> responses = new ArrayList<>();
        for (SitterService service : sitterServiceRepository.findAllBySitter_UserId(sitterId)) {
            responses.add(sitterServiceMapper.toResponse(service));
        }
        return responses;
    }

    // Xem chi tiết
    public SitterServiceResponse getById(@NotNull String id) {
        SitterService service = sitterServiceRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy dịch vụ"));
        return sitterServiceMapper.toResponse(service);
    }

    // Sửa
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
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Dịch vụ cho loài này đã tồn tại");
        }
        sitterServiceMapper.updateEntity(request, service);
        service.setAnimalCategory(category);
        return sitterServiceMapper.toResponse(sitterServiceRepository.saveAndFlush(service));
    }

    // Xóa mềm
    @Transactional
    public void delete(@NotNull String sitterId, @NotNull String id) {
        sitterServiceRepository.delete(findOwnedService(sitterId, id));
    }

    // Các hàm hỗ trợ kiểm tra dữ liệu
    private SitterService findOwnedService(String sitterId, String id) {
        return sitterServiceRepository.findByIdAndSitter_UserId(id, sitterId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy dịch vụ của bạn"));
    }

    private SitterProfile findSitter(String sitterId) {
        User user = userRepository.findById(sitterId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản không hoạt động");
        }
        return sitterProfileRepository.findById(sitterId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Chưa có hồ sơ người chăm"));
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
