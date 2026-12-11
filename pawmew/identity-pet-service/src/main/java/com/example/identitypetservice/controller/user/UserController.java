package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.service.user.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @PostMapping("user/login")
    public UserResponse createUser(@Valid @RequestBody UserCreateRequest request){
        return userService.create(request);
    }

    @GetMapping("user/{userId}")
    public UserResponse getUserById(@PathVariable String userId){
        return userService.getById(userId);
    }
}
