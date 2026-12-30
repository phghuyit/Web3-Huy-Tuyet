package com.example.paymentservice.dto.response;

import com.example.paymentservice.enums.PaymentMethod;
import com.example.paymentservice.enums.PaymentStatus;
import com.example.paymentservice.enums.PayoutStatus;
import com.example.paymentservice.enums.SettlementType;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PaymentTransactionResponse {

    String id;

    String bookingId;

    String bookingCode;

    String payerId;

    String sitterId;

    Long amount;

    PaymentMethod paymentMethod;

    String vnpTxnRef;

    String vnpTransactionNo;

    String vnpResponseCode;

    String vnpBankCode;

    String rawIpn;

    PaymentStatus status;

    Instant linkExpiresAt;

    Instant paidAt;

    SettlementType settlementType;

    Long refundAmount;

    Long platformFee;

    Long sitterEarning;

    Long sitterPenaltyAmount;

    Instant settledAt;

    Instant payoutAvailableAt;

    PayoutStatus payoutStatus;

    Instant payoutPaidAt;

    String payoutTransferRef;

    String payoutPaidByAdminId;

    String disputeReason;

    Instant disputedAt;

    String disputeNote;

    Instant createdAt;

    Instant updatedAt;

    String paymentUrl;
}
