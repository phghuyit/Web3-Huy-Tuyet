package com.example.identitypetservice.dto.request.user;

import jakarta.validation.constraints.NotBlank;
import lombok.Builder;

import java.util.Set;

@Builder
public record RoleRequest(@NotBlank String name,
                          String description,
                          Set<String> permissions) {
}
