package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.request.auth.AuthenticationRequest;
import com.example.identitypetservice.dto.request.auth.IntrospectRequest;
import com.example.identitypetservice.dto.response.auth.IntrospectResponse;
import com.example.identitypetservice.dto.response.user.AuthenticationResponse;
import com.example.identitypetservice.service.user.AuthenticationService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/identity/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthenticationController {

    AuthenticationService authenticationService;


    @PostMapping("/login")
    ApiResponse<AuthenticationResponse> authenticate(@RequestBody @Valid AuthenticationRequest request) {
        return ApiResponse.<AuthenticationResponse>builder().result(authenticationService.authenticate(request)).build();
    }

    @PostMapping("/introspect")
    ApiResponse<IntrospectResponse> introspect(@RequestBody @Valid IntrospectRequest request) {
        return ApiResponse.<IntrospectResponse>builder().result(authenticationService.introspect(request)).build();
    }
}
