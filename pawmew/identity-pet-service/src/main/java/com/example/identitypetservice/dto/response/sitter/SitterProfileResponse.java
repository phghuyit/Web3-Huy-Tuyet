package com.example.identitypetservice.dto.response.sitter;

import java.util.List;
import java.math.BigDecimal;
import com.example.identitypetservice.enums.KycStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

/** Public profile; excludes detailed address, KYC documents and bank information. */
@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterProfileResponse {

    String userId;

    String bio;

    String certifications;

    Integer experienceYears;

    String province;

    String district;

    List<String> facilityPhotoUrls;

    KycStatus kycStatus;

    Boolean isAcceptingBookings;

    Long ratingSum;

    Integer ratingCount;

    BigDecimal rating;
}
