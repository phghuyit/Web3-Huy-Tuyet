package com.example.identitypetservice.dto.response.user;

import java.time.Instant;
import com.example.identitypetservice.enums.UserRole;
import com.example.identitypetservice.enums.UserStatus;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Account details for the owner or authorized administrator; never includes a password. */
@Getter
@Setter
@NoArgsConstructor
public class UserResponse {

    private String id;

    private String email;

    private String fullName;

    private String avatarUrl;

    private String phone;

    private UserRole role;

    private UserStatus status;

    private Instant createdAt;

    private Instant updatedAt;
}
