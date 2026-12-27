package com.example.bookingservice.dto.client;

import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.time.Instant;
import java.util.Set;

@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserClientResponse {
    String id;

    String email;

    String fullName;

    String avatarUrl;

    String phone;

    Set<String> roles;

    String status;

    Instant createdAt;

    Instant updatedAt;
}
