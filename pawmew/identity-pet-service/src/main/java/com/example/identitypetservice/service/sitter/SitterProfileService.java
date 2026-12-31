package com.example.identitypetservice.service.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterProfileCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterProfileUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.AdminSitterProfileResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfilePrivateResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.dto.response.sitter.SitterSearchResponse;
import com.example.identitypetservice.dto.response.sitter.SitterServiceResponse;
import com.example.identitypetservice.enums.KycStatus;
import com.example.identitypetservice.enums.ServiceType;
import com.example.identitypetservice.enums.UserRole;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.sitter.SitterProfileMapper;
import com.example.identitypetservice.mapper.sitter.SitterServiceMapper;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.user.Role;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.notification.AdminNotifier;
import com.example.identitypetservice.repository.sitter.SitterProfileRepository;
import com.example.identitypetservice.repository.sitter.SitterProfileSpecs;
import com.example.identitypetservice.repository.sitter.SitterServiceRepository;
import com.example.identitypetservice.repository.user.RoleRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterProfileService {

    SitterProfileRepository sitterProfileRepository;
    SitterServiceRepository sitterServiceRepository;
    UserRepository userRepository;
    RoleRepository roleRepository;
    SitterProfileMapper sitterProfileMapper;
    SitterServiceMapper sitterServiceMapper;
    AdminNotifier adminNotifier;

    @Transactional
    public SitterProfilePrivateResponse create(String userId,
                                               SitterProfileCreateRequest request) {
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

    public List<SitterSearchResponse> search(
            String province,
            String ward,
            String animalCategoryId,
            ServiceType serviceType,
            Long minPrice,
            Long maxPrice
    ) {
        if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }

        Specification<SitterProfile> spec = Specification.allOf(
                SitterProfileSpecs.fetchUser(),
                SitterProfileSpecs.isPublicActive(),
                SitterProfileSpecs.inProvince(province),
                SitterProfileSpecs.inWard(ward),
                SitterProfileSpecs.hasActiveService(animalCategoryId, serviceType, minPrice, maxPrice)
        );

        Sort sort = Sort.by(
                Sort.Order.desc("rating"),
                Sort.Order.desc("ratingCount")
        );
        List<SitterProfile> profiles = sitterProfileRepository.findAll(spec, sort);
        if (profiles.isEmpty()) {
            return Collections.emptyList();
        }

        List<String> sitterIds = profiles.stream()
                .map(SitterProfile::getUserId)
                .toList();

        Map<String, List<SitterServiceResponse>> servicesBySitter = sitterServiceRepository
                .findAllBySitter_UserIdInAndIsActiveTrue(sitterIds)
                .stream()
                .map(sitterServiceMapper::toResponse)
                .collect(Collectors.groupingBy(SitterServiceResponse::getSitterId));

        return profiles.stream()
                .map(profile -> {
                    SitterSearchResponse response = sitterProfileMapper.toSearchResponse(profile);
                    response.setServices(servicesBySitter.getOrDefault(profile.getUserId(), Collections.emptyList()));
                    return response;
                })
                .toList();
    }

    public SitterProfileResponse getById(String userId) {
        return sitterProfileMapper.toResponse(findProfile(userId));
    }

    public SitterProfilePrivateResponse getPrivateByUserId(String userId) {
        return sitterProfileMapper.toPrivateResponse(findProfile(userId));
    }

    @Transactional
    public SitterProfilePrivateResponse update(String userId,
                                               SitterProfileUpdateRequest request) {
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
    public SitterProfilePrivateResponse submitKyc(String userId) {
        SitterProfile profile = findProfile(userId);
        if (profile.getKycStatus() != KycStatus.DRAFT && profile.getKycStatus() != KycStatus.REJECTED) {
            throw new AppException(ErrorCode.INVALID_KYC_STATUS);
        }
        profile.setKycStatus(KycStatus.PENDING);
        profile.setKycSubmittedAt(Instant.now());
        profile.setKycRejectReason(null);
        adminNotifier.send(
                "kyc:" + userId + ":" + profile.getKycSubmittedAt().toEpochMilli(),
                "KYC_SUBMITTED",
                "Hồ sơ bảo mẫu chờ duyệt",
                profile.getUser().getFullName() + " vừa gửi hồ sơ đăng ký bảo mẫu.",
                "SITTER_PROFILE",
                userId);
        return sitterProfileMapper.toPrivateResponse(sitterProfileRepository.saveAndFlush(profile));
    }

    public List<AdminSitterProfileResponse> getAllForAdmin(KycStatus kycStatus) {
        Specification<SitterProfile> spec = Specification.allOf(
                SitterProfileSpecs.fetchUser(),
                SitterProfileSpecs.hasKycStatus(kycStatus)
        );
        return sitterProfileRepository.findAll(spec, Sort.by(Sort.Order.desc("createdAt"))).stream()
                .map(sitterProfileMapper::toAdminResponse)
                .toList();
    }

    @Transactional
    public AdminSitterProfileResponse approveKyc(String sitterId, String adminId) {
        SitterProfile profile = findProfile(sitterId);
        if (profile.getKycStatus() != KycStatus.PENDING) {
            throw new AppException(ErrorCode.INVALID_KYC_STATUS);
        }
        if (isBlank(profile.getProvince())
                || isBlank(profile.getWard())
                || isBlank(profile.getAddressDetail())
                || isBlank(profile.getBankName())
                || isBlank(profile.getBankAccountNo())
                || isBlank(profile.getBankAccountHolder())
                || profile.getKycDocumentUrls() == null
                || profile.getKycDocumentUrls().isEmpty()) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        User admin = userRepository.findById(adminId).orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED));
        Role sitterRole = roleRepository.findById(UserRole.PET_SITTER.name()).orElseThrow(() ->
                new AppException(ErrorCode.ROLE_NOT_FOUND));

        profile.setKycStatus(KycStatus.VERIFIED);
        profile.setKycReviewedAt(Instant.now());
        profile.setKycReviewedBy(admin);
        profile.setKycRejectReason(null);

        User sitterUser = profile.getUser();
        Set<Role> roles = sitterUser.getRoles() == null ? new HashSet<>() : new HashSet<>(sitterUser.getRoles());
        roles.add(sitterRole);
        sitterUser.setRoles(roles);
        userRepository.save(sitterUser);

        return sitterProfileMapper.toAdminResponse(sitterProfileRepository.saveAndFlush(profile));
    }

    @Transactional
    public AdminSitterProfileResponse rejectKyc(String sitterId, String adminId, String reason) {
        SitterProfile profile = findProfile(sitterId);
        if (profile.getKycStatus() != KycStatus.PENDING) {
            throw new AppException(ErrorCode.INVALID_KYC_STATUS);
        }
        User admin = userRepository.findById(adminId).orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED));

        profile.setKycStatus(KycStatus.REJECTED);
        profile.setKycReviewedAt(Instant.now());
        profile.setKycReviewedBy(admin);
        profile.setKycRejectReason(reason.trim());

        return sitterProfileMapper.toAdminResponse(sitterProfileRepository.saveAndFlush(profile));
    }

    @Transactional
    public void delete(String userId) {
        SitterProfile profile = findProfile(userId);
        profile.setIsAcceptingBookings(false);
        sitterProfileRepository.save(profile);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private SitterProfile findProfile(String userId) {
        return sitterProfileRepository.findById(userId).orElseThrow(() ->
                new AppException(ErrorCode.SITTER_PROFILE_NOT_FOUND));
    }
}
