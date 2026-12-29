package com.example.identitypetservice.dto.request.user;

import com.example.identitypetservice.enums.UserStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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
public class UserUpdateByAdRequest {

    @NotBlank
    @Size(max = 150)
    String fullName;

    @Size(max = 500)
    String avatarUrl;

    @Size(max = 20)
    String phone;

    Set<String> roles;

    UserStatus status;
}
