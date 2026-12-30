package com.example.bookingservice.controller;

import com.example.bookingservice.dto.request.carelog.JobCareLogCreateRequest;
import com.example.bookingservice.dto.response.ApiResponse;
import com.example.bookingservice.dto.response.JobCareLogResponse;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
import com.example.bookingservice.service.JobCareLogService;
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
@RequestMapping("/api/bookings/{bookingId}/care-logs")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class JobCareLogController {

    JobCareLogService jobCareLogService;

    @GetMapping
    public ApiResponse<List<JobCareLogResponse>> getCareLogs(@PathVariable String bookingId) {
        Authentication auth = currentAuth();
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        return ApiResponse.<List<JobCareLogResponse>>builder()
                .result(jobCareLogService.getByBookingId(bookingId, auth.getName(), isAdmin))
                .build();
    }

    @PostMapping
    public ApiResponse<JobCareLogResponse> createCareLog(
            @PathVariable String bookingId,
            @Valid @RequestBody JobCareLogCreateRequest request
    ) {
        return ApiResponse.<JobCareLogResponse>builder()
                .result(jobCareLogService.create(bookingId, currentAuth().getName(), request))
                .build();
    }

    @DeleteMapping("/{logId}")
    public ApiResponse<Void> deleteCareLog(
            @PathVariable String bookingId,
            @PathVariable String logId
    ) {
        jobCareLogService.delete(bookingId, logId, currentAuth().getName());
        return ApiResponse.<Void>builder().build();
    }

    private Authentication currentAuth() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth;
    }
}
