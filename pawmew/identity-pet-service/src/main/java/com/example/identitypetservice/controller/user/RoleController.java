package com.example.identitypetservice.controller.user;

import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.request.user.RoleRequest;
import com.example.identitypetservice.dto.response.user.RoleResponse;
import com.example.identitypetservice.service.user.RoleService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity/roles")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RoleController {

    RoleService roleService;

    @PostMapping
    ApiResponse<RoleResponse> create(@RequestBody @Valid RoleRequest req) {
        return ApiResponse.<RoleResponse>builder()
                .result(roleService.create(req))
                .build();
    }

    @GetMapping
    ApiResponse<List<RoleResponse>> getAll() {
        return ApiResponse.<List<RoleResponse>>builder()
                .result(roleService.getAll())
                .build();
    }

    @GetMapping("/{role}")
    ApiResponse<RoleResponse> getById(@PathVariable String role) {
        return ApiResponse.<RoleResponse>builder()
                .result(roleService.getById(role))
                .build();
    }

    @PutMapping("/{role}")
    ApiResponse<RoleResponse> update(@PathVariable String role, @RequestBody @Valid RoleRequest req) {
        return ApiResponse.<RoleResponse>builder()
                .result(roleService.update(role, req))
                .build();
    }

    @DeleteMapping("/{role}")
    ApiResponse<Void> delete(@PathVariable String role) {
        roleService.delete(role);
        return ApiResponse.<Void>builder().build();
    }
}
