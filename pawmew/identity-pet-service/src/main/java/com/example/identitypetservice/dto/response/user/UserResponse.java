package com.example.identitypetservice.dto.response.user;

import java.time.Instant;
import com.example.identitypetservice.enums.UserRole;
import com.example.identitypetservice.enums.UserStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

/** Account details for the owner or authorized administrator; never includes a password. */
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

    UserRole role;

    UserStatus status;

    Instant createdAt;

    Instant updatedAt;
}
