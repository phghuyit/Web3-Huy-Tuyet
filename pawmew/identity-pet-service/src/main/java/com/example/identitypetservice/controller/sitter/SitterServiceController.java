package com.example.identitypetservice.controller.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterServiceCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceUpdateRequest;
import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.response.sitter.SitterServiceResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.service.sitter.SitterServiceService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterServiceController {

    SitterServiceService sitterServiceService;

    @GetMapping("/sitter/services/{sitterId}")
    public List<SitterServiceResponse> getSitterServiceByID(@PathVariable String sitterId) {
        return sitterServiceService.getAll(sitterId);
    }

    @PostMapping("/sitter/services")
    public ApiResponse<SitterServiceResponse> createSitterService(
            @Valid @RequestBody SitterServiceCreateRequest request
    ) {
        return ApiResponse.<SitterServiceResponse>builder()
                .result(sitterServiceService.create(currentUserId(), request))
                .build();
    }

    @PutMapping("/sitter/services/{serviceId}")
    public ApiResponse<SitterServiceResponse> updateSitterService(
            @PathVariable String serviceId,
            @Valid @RequestBody SitterServiceUpdateRequest request
    ) {
        return ApiResponse.<SitterServiceResponse>builder()
                .result(sitterServiceService.update(currentUserId(), serviceId, request))
                .build();
    }

    @DeleteMapping("/sitter/services/{serviceId}")
    public ApiResponse<Void> deleteSitterService(@PathVariable String serviceId) {
        sitterServiceService.delete(currentUserId(), serviceId);
        return ApiResponse.<Void>builder().build();
    }

    private String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }
}
