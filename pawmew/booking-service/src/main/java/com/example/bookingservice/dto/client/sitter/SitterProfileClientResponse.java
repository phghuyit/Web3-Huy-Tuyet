package com.example.bookingservice.dto.client.sitter;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class SitterProfileClientResponse {
    private String userId;

    private String bio;

    private String certifications;

    private Integer experienceYears;

    private String province;

    private String district;

    private List<String> facilityPhotoUrls;

    private String kycStatus;

    private Boolean isAcceptingBookings;

    private Long ratingSum;

    private Integer ratingCount;

    private BigDecimal rating;
}
