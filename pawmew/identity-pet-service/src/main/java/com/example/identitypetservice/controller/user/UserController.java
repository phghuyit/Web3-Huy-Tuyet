package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.request.ApiResponse;
import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.service.user.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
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

    @GetMapping("user/{userId}")
    public ApiResponse<UserResponse> getUserById(@PathVariable String userId) {
        ApiResponse<UserResponse> apiResponse = new ApiResponse<>();
        apiResponse.setResult(userService.getById(userId));
        return apiResponse;
    }
}
