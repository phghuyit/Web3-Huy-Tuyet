package com.example.identitypetservice.dto.response.sitter;

import com.example.identitypetservice.enums.KycStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterSearchResponse {

    String userId;

    String fullName;

    String avatarUrl;

    String bio;

    String certifications;

    Integer experienceYears;

    String province;

    String ward;

    List<String> facilityPhotoUrls;

    KycStatus kycStatus;

    Boolean isAcceptingBookings;

    Integer ratingCount;

    BigDecimal rating;

    List<SitterServiceResponse> services;
}
