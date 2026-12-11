package com.example.bookingservice.dto.client;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
public class UserClientResponse {
    private String id;

    private String email;

    private String fullName;

    private String avatarUrl;

    private String phone;

    private String role;

    private String status;

    private Instant createdAt;

    private Instant updatedAt;
}
