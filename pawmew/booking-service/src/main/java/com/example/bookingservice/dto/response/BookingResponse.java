package com.example.bookingservice.dto.response;

import com.example.bookingservice.enums.BookingStatus;
import com.example.bookingservice.enums.CancelBy;
import com.example.bookingservice.enums.ServiceLocation;
import com.example.bookingservice.enums.ServiceType;
import com.example.bookingservice.enums.VaccinationStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level=AccessLevel.PRIVATE)
public class BookingResponse {

    String id;
    String bookingCode;
    String customerId;
    String customerName;
    String customerPhone;
    String sitterId;
    String sitterName;
    String sitterPhone;
    Instant serviceStartAt;
    Instant serviceEndAt;
    Integer petCount;
    Long totalAmount;
    String customerNote;
    BookingStatus status;
    Instant sitterResponseDeadline;
    Instant acceptedAt;
    Instant paymentExpiresAt;
    Instant confirmedAt;
    Instant freeCancelUntil;
    Instant sitterStartAt;
    Instant sitterCompletedAt;
    Instant rejectedAt;
    Instant expiredAt;
    Instant cancelledAt;
    CancelBy cancelledBy;
    String cancelReason;
    Boolean isLateCancellation;
    Instant createdAt;
    List<BookingDetailResponse> details;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @FieldDefaults(level = AccessLevel.PRIVATE)
    public static class BookingDetailResponse {
        String id;
        ServiceType serviceType;
        ServiceLocation serviceLocation;
        String serviceAddress;
        String serviceDistrict;
        String serviceProvince;
        String addressNote;
        LocalDate startDate;
        LocalDate endDate;
        Instant serviceStartAt;
        Instant serviceEndAt;
        Integer units;
        Long subtotalAmount;
        Instant createdAt;
        List<BookingPetResponse> pets;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @FieldDefaults(level = AccessLevel.PRIVATE)
    public static class BookingPetResponse {
        String id;
        String petId;
        String animalCategoryId;
        String speciesSnapshot;
        String petNameSnapshot;
        String breedSnapshot;
        BigDecimal weightKgSnapshot;
        VaccinationStatus vaccinationStatusSnapshot;
        String medicalNotesSnapshot;
        String specialCareInstruction;
        String sitterServiceId;
        Long unitPrice;
        Integer units;
        Long lineAmount;
    }
}
