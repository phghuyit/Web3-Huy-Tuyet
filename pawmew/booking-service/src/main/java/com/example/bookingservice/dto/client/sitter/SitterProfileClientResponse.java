package com.example.bookingservice.dto.client.sitter;

import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterProfileClientResponse {
    String userId;

    String bio;

    String certifications;

    Integer experienceYears;

    String province;

    String district;

    List<String> facilityPhotoUrls;

    String kycStatus;

    Boolean isAcceptingBookings;

    Long ratingSum;

    Integer ratingCount;

    BigDecimal rating;
}
