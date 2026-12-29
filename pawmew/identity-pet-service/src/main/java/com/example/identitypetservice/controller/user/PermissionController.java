package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.request.user.PermissionRequest;
import com.example.identitypetservice.dto.response.user.PermissionResponse;
import com.example.identitypetservice.service.user.PermissionService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity/permissions")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PermissionController {

    PermissionService permissionService;

    @PostMapping
    ApiResponse<PermissionResponse> create(@RequestBody @Valid PermissionRequest req) {
        return ApiResponse.<PermissionResponse>builder()
                .result(permissionService.create(req))
                .build();
    }

    @GetMapping
    ApiResponse<List<PermissionResponse>> getAll() {
        return ApiResponse.<List<PermissionResponse>>builder()
                .result(permissionService.getAll())
                .build();
    }

    @GetMapping("/{permission}")
    ApiResponse<PermissionResponse> getById(@PathVariable String permission) {
        return ApiResponse.<PermissionResponse>builder()
                .result(permissionService.getById(permission))
                .build();
    }

    @PutMapping("/{permission}")
    ApiResponse<PermissionResponse> update(
            @PathVariable String permission,
            @RequestBody @Valid PermissionRequest req
    ) {
        return ApiResponse.<PermissionResponse>builder()
                .result(permissionService.update(permission, req))
                .build();
    }

    @DeleteMapping("/{permission}")
    ApiResponse<Void> delete(@PathVariable String permission) {
        permissionService.delete(permission);
        return ApiResponse.<Void>builder().build();
    }
}
