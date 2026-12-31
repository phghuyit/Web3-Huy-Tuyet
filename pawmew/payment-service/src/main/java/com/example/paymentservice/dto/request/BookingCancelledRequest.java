package com.example.paymentservice.dto.request;

import com.example.paymentservice.enums.SettlementType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BookingCancelledRequest(
        @NotNull SettlementType settlementType,
        @Size(max = 255) String refundBankInfo
) {
}
