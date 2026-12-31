package com.example.notificationservice.controller;

import com.example.notificationservice.dto.response.AdminInboxResponse;
import com.example.notificationservice.dto.response.ApiResponse;
import com.example.notificationservice.service.AdminNotificationService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notification/admin")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AdminNotificationController {

    AdminNotificationService adminNotificationService;

    @GetMapping("/inbox")
    ApiResponse<AdminInboxResponse> getInbox(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.<AdminInboxResponse>builder()
                .result(adminNotificationService.getInbox(jwt.getSubject()))
                .build();
    }

    @PatchMapping("/{notificationId}/read")
    ApiResponse<Void> markRead(@AuthenticationPrincipal Jwt jwt, @PathVariable String notificationId) {
        adminNotificationService.markRead(jwt.getSubject(), notificationId);
        return ApiResponse.<Void>builder().build();
    }

    @PatchMapping("/read-all")
    ApiResponse<Void> markAllRead(@AuthenticationPrincipal Jwt jwt) {
        adminNotificationService.markAllRead(jwt.getSubject());
        return ApiResponse.<Void>builder().build();
    }
}
