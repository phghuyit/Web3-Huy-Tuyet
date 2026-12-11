package com.example.bookingservice.dto.request.booking;

import com.example.bookingservice.enums.ServiceType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public record BookingCreationRequest(@NotBlank String customerName,
                                     @NotBlank String customerPhone,
                                     @NotBlank String sitterId,
                                     String customerNote,
                                     @NotEmpty @Valid List<BookingDetailRequest>details) {

    public static record BookingDetailRequest(
                                                @NotNull ServiceType serviceType,
                                                String serviceAddress,
                                                String serviceDistrict,
                                                String serviceProvince,
                                                String addressNote,
                                                @NotNull Instant serviceStartAt,
                                                @NotNull Instant serviceEndAt,
                                                @NotEmpty @Valid List<BookingPetRequest> pets)
    {
    }

    public static record BookingPetRequest(@NotBlank String petId,
                                           String specialCareInstruction,
                                           @NotBlank String sitterServiceId) {
    }
}
