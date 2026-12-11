package com.example.identitypetservice.dto.response.sitter;

import java.time.Instant;
import java.util.List;
import java.math.BigDecimal;
import com.example.identitypetservice.enums.KycStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

/** Private profile for its owner or an authorized administrator only. */
@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterProfilePrivateResponse {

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

    String addressDetail;

    List<String> kycDocumentUrls;

    String bankName;

    String bankAccountNo;

    String bankAccountHolder;

    Instant kycSubmittedAt;

    Instant kycReviewedAt;

    String kycReviewedById;

    String kycRejectReason;

    Instant createdAt;

    Instant updatedAt;
}
