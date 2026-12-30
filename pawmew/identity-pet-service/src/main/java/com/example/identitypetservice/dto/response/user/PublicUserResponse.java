package com.example.identitypetservice.dto.response.user;

import com.example.identitypetservice.enums.UserStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PublicUserResponse {

    String id;

    String fullName;

    String avatarUrl;

    String phone;

    UserStatus status;
}
