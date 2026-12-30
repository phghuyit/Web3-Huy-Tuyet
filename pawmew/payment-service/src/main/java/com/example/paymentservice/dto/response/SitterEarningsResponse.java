package com.example.paymentservice.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterEarningsResponse {

    Long totalEarned;

    Long holdingAmount;

    Long readyForPayoutAmount;

    Long paidAmount;

    Double platformFeeRate;

    List<PaymentTransactionResponse> transactions;
}
