package com.example.identitypetservice.dto.request.sitter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterProfileCreateRequest {

    String bio;

    String certifications;

    @NotNull
    @PositiveOrZero
    Integer experienceYears = 0;

    @Size(max = 100)
    String province;

    @Size(max = 100)
    String district;

    @Size(max = 300)
    String addressDetail;

    @NotNull
    List<@NotBlank String> facilityPhotoUrls = new ArrayList<>();

    @NotNull
    List<@NotBlank String> kycDocumentUrls = new ArrayList<>();

    @Size(max = 100)
    String bankName;

    @Size(max = 50)
    String bankAccountNo;

    @Size(max = 150)
    String bankAccountHolder;

    @NotNull
    Boolean isAcceptingBookings = true;
}
