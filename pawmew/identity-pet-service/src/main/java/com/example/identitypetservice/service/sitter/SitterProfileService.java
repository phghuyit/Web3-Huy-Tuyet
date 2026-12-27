package com.example.identitypetservice.service.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterProfileCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterProfileUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterProfilePrivateResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.enums.KycStatus;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.sitter.SitterProfileMapper;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.sitter.SitterProfileRepository;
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
import java.util.Objects;

@Service
@Validated
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterProfileService {

    SitterProfileRepository sitterProfileRepository;
    UserRepository userRepository;
    SitterProfileMapper sitterProfileMapper;

    @Transactional
    public SitterProfilePrivateResponse create(@NotNull String userId,
                                               @NotNull @Valid SitterProfileCreateRequest request) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_INACTIVE);
        }
        if (sitterProfileRepository.existsById(userId)) {
            throw new AppException(ErrorCode.SITTER_PROFILE_EXISTED);
        }
        SitterProfile profile = sitterProfileMapper.toEntity(request);
        profile.setUser(user);
        return sitterProfileMapper.toPrivateResponse(sitterProfileRepository.saveAndFlush(profile));
    }

    public List<SitterProfileResponse> getAll() {
        return sitterProfileRepository.findAll().stream()
                .map(sitterProfileMapper::toResponse)
                .toList();
    }

    public SitterProfileResponse getById(@NotNull String userId) {
        return sitterProfileMapper.toResponse(findProfile(userId));
    }

    public SitterProfilePrivateResponse getPrivateByUserId(@NotNull String userId) {
        return sitterProfileMapper.toPrivateResponse(findProfile(userId));
    }

    @Transactional
    public SitterProfilePrivateResponse update(@NotNull String userId,
                                               @NotNull @Valid SitterProfileUpdateRequest request) {
        SitterProfile profile = findProfile(userId);
        boolean documentsChanged = !Objects.equals(profile.getKycDocumentUrls(), request.getKycDocumentUrls())
                || !Objects.equals(profile.getCertifications(), request.getCertifications());
        sitterProfileMapper.updateEntity(request, profile);
        if (documentsChanged) {
            profile.setKycStatus(KycStatus.DRAFT);
            profile.setKycReviewedBy(null);
        }
        return sitterProfileMapper.toPrivateResponse(sitterProfileRepository.saveAndFlush(profile));
    }

    @Transactional
    public void delete(@NotNull String userId) {
        SitterProfile profile = findProfile(userId);
        profile.setIsAcceptingBookings(false);
        sitterProfileRepository.save(profile);
    }

    private SitterProfile findProfile(String userId) {
        return sitterProfileRepository.findById(userId).orElseThrow(() ->
                new AppException(ErrorCode.SITTER_PROFILE_NOT_FOUND));
    }
}
