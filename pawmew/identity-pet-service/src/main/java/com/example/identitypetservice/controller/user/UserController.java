package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.request.user.ChangePasswordRequest;
import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.request.user.UserStatusUpdateRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateRequest;
import com.example.identitypetservice.dto.response.user.AdminUserResponse;
import com.example.identitypetservice.dto.response.user.PublicUserResponse;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.service.user.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserController {

    UserService userService;

    @PostMapping("user/register")
    public ApiResponse<UserResponse> createUser(@Valid @RequestBody UserCreateRequest request) {
        ApiResponse<UserResponse> apiResponse = new ApiResponse<>();
        apiResponse.setResult(userService.create(request));
        return apiResponse;
    }

    @GetMapping("user/my-info")
    public ApiResponse<UserResponse> getMyInfo() {
        ApiResponse<UserResponse> apiResponse = new ApiResponse<>();
        apiResponse.setResult(userService.getMyInfo());
        return apiResponse;
    }

    @PutMapping("user/my-info")
    public ApiResponse<UserResponse> updateMyInfo(@Valid @RequestBody UserUpdateRequest request) {
        return ApiResponse.<UserResponse>builder()
                .result(userService.updateMyInfo(request))
                .build();
    }

    @PutMapping("user/change-password")
    public ApiResponse<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(request);
        return ApiResponse.<Void>builder().build();
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("user/{userId}")
    public ApiResponse<AdminUserResponse> getUserByIdForAd(@PathVariable String userId) {
        ApiResponse<AdminUserResponse> apiResponse = new ApiResponse<>();
        apiResponse.setResult(userService.getByIdForAdmin(userId));
        return apiResponse;
    }

    @GetMapping("user/{userId}/public")
    public PublicUserResponse getPublicUserById(@PathVariable String userId) {
        return userService.getPublicById(userId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("admin/users")
    public ApiResponse<List<AdminUserResponse>> getAllUsersForAdmin() {
        return ApiResponse.<List<AdminUserResponse>>builder()
                .result(userService.getAllForAdmin())
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("admin/users/{userId}/status")
    public ApiResponse<AdminUserResponse> updateUserStatusForAdmin(
            @PathVariable String userId,
            @Valid @RequestBody UserStatusUpdateRequest request
    ) {
        return ApiResponse.<AdminUserResponse>builder()
                .result(userService.updateStatusForAdmin(userId, request.getStatus()))
                .build();
    }
}
