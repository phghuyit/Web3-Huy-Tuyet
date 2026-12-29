package com.example.identitypetservice.dto.response.user;

import com.example.identitypetservice.enums.UserStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserResponse {

    String id;

    String email;

    String fullName;

    String avatarUrl;

    String phone;

    Set<RoleResponse> roles;

    UserStatus status;
}
