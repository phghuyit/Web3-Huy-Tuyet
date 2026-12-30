package com.example.paymentservice.seed;

import com.example.paymentservice.entity.PaymentTransactions;
import com.example.paymentservice.entity.Refunds;
import com.example.paymentservice.enums.*;
import com.example.paymentservice.repository.PaymentTransactionRepository;
import com.example.paymentservice.repository.RefundRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Slf4j
@Component
@Profile("local")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PaymentDataSeeder implements CommandLineRunner {

    static final String CUSTOMER_HUY_ID = "11111111-1111-1111-1111-111111111101";
    static final String CUSTOMER_LINH_ID = "11111111-1111-1111-1111-111111111102";
    static final String SITTER_LAN_ID = "22222222-2222-2222-2222-222222222201";
    static final String SITTER_MINH_ID = "22222222-2222-2222-2222-222222222202";

    PaymentTransactionRepository paymentTransactionRepository;
    RefundRepository refundRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (paymentTransactionRepository.count() > 0) {
            log.info("[SEEDER] Dữ liệu payment-service đã tồn tại — bỏ qua bước seed.");
            return;
        }

        Instant now = Instant.now();

        PaymentTransactions txReady = PaymentTransactions.builder()
                .bookingId("66666666-6666-6666-6666-666666666601")
                .bookingCode("PM-2026-0001")
                .payerId(CUSTOMER_HUY_ID)
                .sitterId(SITTER_LAN_ID)
                .amount(500_000L)
                .paymentMethod(PaymentMethod.VNPAY)
                .vnpTxnRef("PMSEED0000000001")
                .vnpTransactionNo("VNPSEED0001")
                .vnpResponseCode("00")
                .vnpBankCode("NCB")
                .status(PaymentStatus.SUCCESS)
                .linkExpiresAt(now.minus(5, ChronoUnit.DAYS))
                .paidAt(now.minus(5, ChronoUnit.DAYS))
                .settlementType(SettlementType.COMPLETED)
                .refundAmount(0L)
                .platformFee(50_000L)
                .sitterEarning(450_000L)
                .settledAt(now.minus(4, ChronoUnit.DAYS))
                .payoutAvailableAt(now.minus(1, ChronoUnit.DAYS))
                .payoutStatus(PayoutStatus.READY_FOR_PAYOUT)
                .build();

        PaymentTransactions txHolding = PaymentTransactions.builder()
                .bookingId("66666666-6666-6666-6666-666666666602")
                .bookingCode("PM-2026-0002")
                .payerId(CUSTOMER_HUY_ID)
                .sitterId(SITTER_LAN_ID)
                .amount(120_000L)
                .paymentMethod(PaymentMethod.VNPAY)
                .vnpTxnRef("PMSEED0000000002")
                .vnpTransactionNo("VNPSEED0002")
                .vnpResponseCode("00")
                .vnpBankCode("VCB")
                .status(PaymentStatus.SUCCESS)
                .linkExpiresAt(now.minus(1, ChronoUnit.DAYS))
                .paidAt(now.minus(1, ChronoUnit.DAYS))
                .settlementType(SettlementType.COMPLETED)
                .refundAmount(0L)
                .platformFee(12_000L)
                .sitterEarning(108_000L)
                .settledAt(now.minus(12, ChronoUnit.HOURS))
                .payoutAvailableAt(now.plus(60, ChronoUnit.HOURS))
                .payoutStatus(PayoutStatus.HOLDING)
                .build();

        PaymentTransactions txDisputed = PaymentTransactions.builder()
                .bookingId("66666666-6666-6666-6666-666666666603")
                .bookingCode("PM-2026-0003")
                .payerId(CUSTOMER_LINH_ID)
                .sitterId(SITTER_MINH_ID)
                .amount(300_000L)
                .paymentMethod(PaymentMethod.VNPAY)
                .vnpTxnRef("PMSEED0000000003")
                .vnpTransactionNo("VNPSEED0003")
                .vnpResponseCode("00")
                .vnpBankCode("TCB")
                .status(PaymentStatus.SUCCESS)
                .linkExpiresAt(now.minus(2, ChronoUnit.DAYS))
                .paidAt(now.minus(2, ChronoUnit.DAYS))
                .settlementType(SettlementType.COMPLETED)
                .refundAmount(0L)
                .platformFee(30_000L)
                .sitterEarning(270_000L)
                .settledAt(now.minus(1, ChronoUnit.DAYS))
                .payoutAvailableAt(now.plus(2, ChronoUnit.DAYS))
                .payoutStatus(PayoutStatus.DISPUTED)
                .disputeReason("Dịch vụ chưa hoàn tất đúng giờ cam kết.")
                .disputedAt(now.minus(4, ChronoUnit.HOURS))
                .build();

        paymentTransactionRepository.saveAllAndFlush(List.of(txReady, txHolding, txDisputed));

        Refunds pendingRefund = Refunds.builder()
                .bookingId(txDisputed.getBookingId())
                .paymentTransaction(txDisputed)
                .payerId(txDisputed.getPayerId())
                .amount(txDisputed.getAmount())
                .reason(RefundReason.DISPUTE_REFUND)
                .method(RefundMethod.BANK_TRANSFER)
                .status(RefundStatus.PENDING)
                .refundBankInfo("Vietcombank - 0071009999999 - VO MY LINH")
                .build();

        refundRepository.saveAndFlush(pendingRefund);
        log.info("[SEEDER] Nạp dữ liệu mẫu thành công: 3 payment transactions, 1 refund.");
    }
}
