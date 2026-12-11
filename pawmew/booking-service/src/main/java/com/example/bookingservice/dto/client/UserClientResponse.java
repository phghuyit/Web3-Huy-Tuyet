package com.example.bookingservice.dto.client;

import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserClientResponse {
    String id;

    String email;

    String fullName;

    String avatarUrl;

    String phone;

    String role;

    String status;

    Instant createdAt;

    Instant updatedAt;
}
