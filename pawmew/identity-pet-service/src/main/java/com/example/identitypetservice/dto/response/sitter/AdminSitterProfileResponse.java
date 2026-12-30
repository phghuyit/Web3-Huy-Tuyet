package com.example.identitypetservice.dto.response.sitter;

import com.example.identitypetservice.enums.KycStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AdminSitterProfileResponse {

    String userId;

    String fullName;

    String email;

    String phone;

    String avatarUrl;

    String bio;

    String certifications;

    Integer experienceYears;

    String province;

    String ward;

    String addressDetail;

    List<String> facilityPhotoUrls;

    List<String> kycDocumentUrls;

    String bankName;

    String bankAccountNo;

    String bankAccountHolder;

    KycStatus kycStatus;

    Boolean isAcceptingBookings;

    Long ratingSum;

    Integer ratingCount;

    BigDecimal rating;

    Instant kycSubmittedAt;

    Instant kycReviewedAt;

    String kycReviewedById;

    String kycRejectReason;

    Instant createdAt;

    Instant updatedAt;
}
