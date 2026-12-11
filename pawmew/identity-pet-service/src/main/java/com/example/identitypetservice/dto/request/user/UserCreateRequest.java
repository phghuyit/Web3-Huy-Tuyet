package com.example.identitypetservice.dto.request.user;

import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserCreateRequest {

    @NotBlank
    @Email
    @Size(max = 255)
    String email;

    @NotBlank
    @Size(min = 8, max = 72)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    String password;

    @NotBlank
    @Size(max = 255)
    String fullName;

    @Size(max = 255)
    String avatarUrl;

    @Size(max = 20)
    String phone;
}
