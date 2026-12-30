package com.example.paymentservice.dto.request;

import com.example.paymentservice.enums.SettlementType;
import jakarta.validation.constraints.NotNull;

public record PaymentSettleRequest(
        @NotNull SettlementType settlementType
) {
}
