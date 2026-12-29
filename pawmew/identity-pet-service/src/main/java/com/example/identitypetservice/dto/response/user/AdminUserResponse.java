package com.example.identitypetservice.dto.response.user;

import com.example.identitypetservice.enums.UserStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AdminUserResponse {

    String id;
    String email;
    String fullName;
    String avatarUrl;
    String phone;
    Set<RoleResponse> roles;
    UserStatus status;
    Instant createdAt;
    Instant updatedAt;
    Instant deletedAt;
}
