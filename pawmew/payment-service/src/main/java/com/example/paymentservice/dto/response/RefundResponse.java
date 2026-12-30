package com.example.paymentservice.dto.response;

import com.example.paymentservice.enums.RefundMethod;
import com.example.paymentservice.enums.RefundReason;
import com.example.paymentservice.enums.RefundStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class RefundResponse {

    String id;

    String bookingId;

    String bookingCode;

    String paymentTransactionId;

    String payerId;

    Long amount;

    RefundReason reason;

    RefundMethod method;

    RefundStatus status;

    String refundBankInfo;

    String transferRef;

    String failureReason;

    String processedByAdminId;

    Instant requestedAt;

    Instant completedAt;

    Instant updatedAt;
}
