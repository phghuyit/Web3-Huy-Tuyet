package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.response.user.AdminUserResponse;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.service.user.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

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
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("user/{userId}")
    public ApiResponse<AdminUserResponse> getUserByIdForAd(@PathVariable String userId) {
        ApiResponse<AdminUserResponse> apiResponse = new ApiResponse<>();
        apiResponse.setResult(userService.getByIdForAdmin(userId));
        return apiResponse;
    }
}
