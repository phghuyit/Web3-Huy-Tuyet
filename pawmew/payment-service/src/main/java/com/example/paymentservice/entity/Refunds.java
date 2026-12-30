package com.example.paymentservice.entity;

import com.example.paymentservice.enums.RefundMethod;
import com.example.paymentservice.enums.RefundReason;
import com.example.paymentservice.enums.RefundStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "refunds")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Refunds {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 36)
    private String id;

    @Column(length = 36, nullable = false)
    private String bookingId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "payment_transaction_id", nullable = false, unique = true)
    private PaymentTransactions paymentTransaction;

    @Column(length = 36, nullable = false)
    private String payerId;

    @Column(nullable = false)
    private Long amount;

    @Column(length = 30, nullable = false)
    @Enumerated(EnumType.STRING)
    private RefundReason reason;

    @Builder.Default
    @Column(length = 20, nullable = false)
    @Enumerated(EnumType.STRING)
    private RefundMethod method = RefundMethod.BANK_TRANSFER;

    @Builder.Default
    @Column(length = 20, nullable = false)
    @Enumerated(EnumType.STRING)
    private RefundStatus status = RefundStatus.PENDING;

    @Column(length = 255)
    private String refundBankInfo;

    @Column(length = 100)
    private String transferRef;

    @Column(columnDefinition = "TEXT")
    private String failureReason;

    @Column(length = 36)
    private String processedByAdminId;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant requestedAt;

    private Instant completedAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;
}
