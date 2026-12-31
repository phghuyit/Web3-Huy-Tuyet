package com.example.bookingservice.dto.client;

// settlementType khớp enum SettlementType của payment-service
public record BookingCancelledRequest(String settlementType, String refundBankInfo) {
}
