package com.example.identitypetservice.dto.response.sitter;

import java.time.Instant;
import java.util.List;
import java.math.BigDecimal;
import com.example.identitypetservice.enums.KycStatus;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Private profile for its owner or an authorized administrator only. */
@Getter
@Setter
@NoArgsConstructor
public class SitterProfilePrivateResponse {

    private String userId;

    private String bio;

    private String certifications;

    private Integer experienceYears;

    private String province;

    private String district;

    private List<String> facilityPhotoUrls;

    private KycStatus kycStatus;

    private Boolean isAcceptingBookings;

    private Long ratingSum;

    private Integer ratingCount;

    private BigDecimal rating;

    private String addressDetail;

    private List<String> kycDocumentUrls;

    private String bankName;

    private String bankAccountNo;

    private String bankAccountHolder;

    private Instant kycSubmittedAt;

    private Instant kycReviewedAt;

    private String kycReviewedById;

    private String kycRejectReason;

    private Instant createdAt;

    private Instant updatedAt;
}
