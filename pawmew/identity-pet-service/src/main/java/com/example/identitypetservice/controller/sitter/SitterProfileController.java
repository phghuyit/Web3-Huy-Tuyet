package com.example.identitypetservice.controller.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterKycRejectRequest;
import com.example.identitypetservice.dto.request.sitter.SitterProfileCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterProfileUpdateRequest;
import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.response.sitter.AdminSitterProfileResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfilePrivateResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.dto.response.sitter.SitterSearchResponse;
import com.example.identitypetservice.enums.KycStatus;
import com.example.identitypetservice.enums.ServiceType;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.service.sitter.SitterProfileService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterProfileController {

    SitterProfileService sitterProfileService;

    @GetMapping("/sitters")
    public ApiResponse<List<SitterSearchResponse>> searchSitters(
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String ward,
            @RequestParam(required = false) String animalCategoryId,
            @RequestParam(required = false) ServiceType serviceType,
            @RequestParam(required = false) Long minPrice,
            @RequestParam(required = false) Long maxPrice
    ) {
        return ApiResponse.<List<SitterSearchResponse>>builder()
                .result(sitterProfileService.search(province, ward, animalCategoryId, serviceType, minPrice, maxPrice))
                .build();
    }

    @GetMapping("/sitter/profile/my")
    public ApiResponse<SitterProfilePrivateResponse> getMySitterProfile() {
        return ApiResponse.<SitterProfilePrivateResponse>builder()
                .result(sitterProfileService.getPrivateByUserId(currentUserId()))
                .build();
    }

    @PostMapping("/sitter/profile")
    public ApiResponse<SitterProfilePrivateResponse> createSitterProfile(
            @Valid @RequestBody SitterProfileCreateRequest request
    ) {
        return ApiResponse.<SitterProfilePrivateResponse>builder()
                .result(sitterProfileService.create(currentUserId(), request))
                .build();
    }

    @PutMapping("/sitter/profile")
    public ApiResponse<SitterProfilePrivateResponse> updateSitterProfile(
            @Valid @RequestBody SitterProfileUpdateRequest request
    ) {
        return ApiResponse.<SitterProfilePrivateResponse>builder()
                .result(sitterProfileService.update(currentUserId(), request))
                .build();
    }

    @PostMapping("/sitter/kyc/submit")
    public ApiResponse<SitterProfilePrivateResponse> submitKyc() {
        return ApiResponse.<SitterProfilePrivateResponse>builder()
                .result(sitterProfileService.submitKyc(currentUserId()))
                .build();
    }

    @GetMapping("/sitter/profile/{sitterId}")
    public SitterProfileResponse getSitterProfileByID(@PathVariable String sitterId) {
        return sitterProfileService.getById(sitterId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/sitters")
    public ApiResponse<List<AdminSitterProfileResponse>> getAllSittersForAdmin(
            @RequestParam(required = false) KycStatus kycStatus
    ) {
        return ApiResponse.<List<AdminSitterProfileResponse>>builder()
                .result(sitterProfileService.getAllForAdmin(kycStatus))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/admin/sitters/{sitterId}/approve")
    public ApiResponse<AdminSitterProfileResponse> approveSitterKyc(@PathVariable String sitterId) {
        return ApiResponse.<AdminSitterProfileResponse>builder()
                .result(sitterProfileService.approveKyc(sitterId, currentUserId()))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/admin/sitters/{sitterId}/reject")
    public ApiResponse<AdminSitterProfileResponse> rejectSitterKyc(
            @PathVariable String sitterId,
            @Valid @RequestBody SitterKycRejectRequest request
    ) {
        return ApiResponse.<AdminSitterProfileResponse>builder()
                .result(sitterProfileService.rejectKyc(sitterId, currentUserId(), request.getReason()))
                .build();
    }

    private String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }
}
