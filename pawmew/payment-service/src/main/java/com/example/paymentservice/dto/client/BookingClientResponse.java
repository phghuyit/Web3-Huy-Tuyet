package com.example.paymentservice.dto.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.Instant;

// Chỉ lấy những trường cần cho thanh toán
@JsonIgnoreProperties(ignoreUnknown = true)
public record BookingClientResponse(
        String id,
        String bookingCode,
        String customerId,
        String sitterId,
        Long totalAmount,
        String status,
        Instant paymentExpiresAt
) {
}
