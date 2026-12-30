package com.example.paymentservice.entity;

import com.example.paymentservice.enums.PaymentMethod;
import com.example.paymentservice.enums.PaymentStatus;
import com.example.paymentservice.enums.PayoutStatus;
import com.example.paymentservice.enums.SettlementType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "payment_transactions")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class PaymentTransactions {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 36)
    private String id;

    @Column(length = 36, nullable = false)
    private String bookingId;

    @Column(length = 32, nullable = false)
    private String bookingCode;

    @Column(length = 36, nullable = false)
    private String payerId;

    @Column(length = 36, nullable = false)
    private String sitterId;

    @Column(nullable = false)
    private Long amount;

    @Builder.Default
    @Column(length = 30, nullable = false)
    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.VNPAY;

    // Mã do hệ thống sinh, gửi sang VNPay
    @Column(length = 100, nullable = false, unique = true)
    private String vnpTxnRef;

    // Mã giao dịch do VNPay trả về
    @Column(length = 100, unique = true)
    private String vnpTransactionNo;

    @Column(length = 10)
    private String vnpResponseCode;

    @Column(length = 20)
    private String vnpBankCode;

    @Column(columnDefinition = "TEXT")
    private String rawIpn;

    @Builder.Default
    @Column(length = 20, nullable = false)
    @Enumerated(EnumType.STRING)
    private PaymentStatus status = PaymentStatus.PENDING;

    @Column(nullable = false)
    private Instant linkExpiresAt;

    private Instant paidAt;

    // Quyết toán: refundAmount + platformFee + sitterEarning = amount
    @Column(length = 30)
    @Enumerated(EnumType.STRING)
    private SettlementType settlementType;

    @Builder.Default
    @Column(nullable = false)
    private Long refundAmount = 0L;

    @Builder.Default
    @Column(nullable = false)
    private Long platformFee = 0L;

    @Builder.Default
    @Column(nullable = false)
    private Long sitterEarning = 0L;

    @Builder.Default
    @Column(nullable = false)
    private Long sitterPenaltyAmount = 0L;

    private Instant settledAt;

    // Hết hạn khiếu nại: settledAt + 3 ngày
    private Instant payoutAvailableAt;

    @Builder.Default
    @Column(length = 20, nullable = false)
    @Enumerated(EnumType.STRING)
    private PayoutStatus payoutStatus = PayoutStatus.NONE;

    private Instant payoutPaidAt;

    @Column(length = 100)
    private String payoutTransferRef;

    @Column(length = 36)
    private String payoutPaidByAdminId;

    @Column(columnDefinition = "TEXT")
    private String disputeReason;

    private Instant disputedAt;

    @Column(columnDefinition = "TEXT")
    private String disputeNote;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;
}
