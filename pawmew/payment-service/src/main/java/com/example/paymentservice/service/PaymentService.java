package com.example.paymentservice.service;

import com.example.paymentservice.dto.request.DisputeCreateRequest;
import com.example.paymentservice.dto.request.DisputeResolveRequest;
import com.example.paymentservice.dto.request.PaymentCreateRequest;
import com.example.paymentservice.dto.request.PayoutMarkPaidRequest;
import com.example.paymentservice.dto.response.PaymentTransactionResponse;
import com.example.paymentservice.dto.response.SitterEarningsResponse;
import com.example.paymentservice.entity.PaymentTransactions;
import com.example.paymentservice.entity.Refunds;
import com.example.paymentservice.enums.*;
import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import com.example.paymentservice.mapper.PaymentMapper;
import com.example.paymentservice.repository.PaymentTransactionRepository;
import com.example.paymentservice.repository.RefundRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PaymentService {

    static final double PLATFORM_FEE_RATE = 0.10;
    static final long HOLDING_DAYS = 3L;

    PaymentTransactionRepository paymentTransactionRepository;
    RefundRepository refundRepository;
    PaymentMapper paymentMapper;
    VnpayService vnpayService;

    @Transactional
    public PaymentTransactionResponse createVnpayPayment(String payerId, PaymentCreateRequest request) {
        if (paymentTransactionRepository.existsByBookingIdAndStatus(request.bookingId(), PaymentStatus.SUCCESS)) {
            throw new AppException(ErrorCode.PAYMENT_ALREADY_PAID);
        }
        String txnRef = "PM" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase();
        Instant expiresAt = request.linkExpiresAt() != null
                ? request.linkExpiresAt()
                : Instant.now().plus(15, ChronoUnit.MINUTES);

        PaymentTransactions tx = PaymentTransactions.builder()
                .bookingId(request.bookingId())
                .bookingCode(request.bookingCode())
                .payerId(payerId)
                .sitterId(request.sitterId())
                .amount(request.amount())
                .paymentMethod(PaymentMethod.VNPAY)
                .vnpTxnRef(txnRef)
                .status(PaymentStatus.PENDING)
                .linkExpiresAt(expiresAt)
                .payoutStatus(PayoutStatus.NONE)
                .build();

        PaymentTransactions saved = paymentTransactionRepository.saveAndFlush(tx);
        PaymentTransactionResponse response = paymentMapper.toResponse(saved);
        response.setPaymentUrl(vnpayService.buildPaymentUrl(txnRef, request.amount()));
        return response;
    }

    @Transactional
    public PaymentTransactionResponse handleVnpayCallback(Map<String, String> params) {
        if (!vnpayService.verifySignature(params)) {
            throw new AppException(ErrorCode.PAYMENT_SIGNATURE_INVALID);
        }
        String txnRef = params.get("vnp_TxnRef");
        if (txnRef == null || txnRef.isBlank()) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        PaymentTransactions tx = paymentTransactionRepository.findByVnpTxnRef(txnRef)
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_NOT_FOUND));

        String rawAmount = params.get("vnp_Amount");
        if (rawAmount != null && !rawAmount.isBlank()) {
            long callbackAmount = Long.parseLong(rawAmount) / 100;
            if (callbackAmount != tx.getAmount()) {
                throw new AppException(ErrorCode.PAYMENT_AMOUNT_MISMATCH);
            }
        }
        if (tx.getStatus() == PaymentStatus.SUCCESS) {
            throw new AppException(ErrorCode.PAYMENT_DUPLICATE);
        }

        String responseCode = params.get("vnp_ResponseCode");
        tx.setVnpTransactionNo(params.get("vnp_TransactionNo"));
        tx.setVnpResponseCode(responseCode);
        tx.setVnpBankCode(params.get("vnp_BankCode"));
        tx.setRawIpn(params.toString());

        if ("00".equals(responseCode)) {
            tx.setStatus(PaymentStatus.SUCCESS);
            tx.setPaidAt(Instant.now());
        } else {
            tx.setStatus(PaymentStatus.FAILED);
        }
        return paymentMapper.toResponse(paymentTransactionRepository.saveAndFlush(tx));
    }

    public List<PaymentTransactionResponse> getMyPayments(String payerId) {
        return paymentMapper.toResponseList(
                paymentTransactionRepository.findByPayerIdOrderByCreatedAtDesc(payerId)
        );
    }

    public List<PaymentTransactionResponse> getByBookingId(String bookingId, String userId, boolean isAdmin) {
        List<PaymentTransactions> list = paymentTransactionRepository.findByBookingIdOrderByCreatedAtDesc(bookingId);
        if (!isAdmin) {
            boolean allowed = list.isEmpty() || list.stream()
                    .anyMatch(tx -> userId.equals(tx.getPayerId()) || userId.equals(tx.getSitterId()));
            if (!allowed) {
                throw new AppException(ErrorCode.UNAUTHORIZED);
            }
        }
        return paymentMapper.toResponseList(list);
    }

    public SitterEarningsResponse getSitterEarnings(String sitterId) {
        List<PaymentTransactions> list = paymentTransactionRepository.findBySitterIdOrderByCreatedAtDesc(sitterId);
        long holding = 0L;
        long ready = 0L;
        long paid = 0L;
        for (PaymentTransactions tx : list) {
            if (tx.getStatus() != PaymentStatus.SUCCESS) {
                continue;
            }
            if (tx.getPayoutStatus() == PayoutStatus.HOLDING) {
                holding += tx.getSitterEarning();
            } else if (tx.getPayoutStatus() == PayoutStatus.READY_FOR_PAYOUT) {
                ready += tx.getSitterEarning();
            } else if (tx.getPayoutStatus() == PayoutStatus.PAID) {
                paid += tx.getSitterEarning();
            }
        }
        return SitterEarningsResponse.builder()
                .totalEarned(paid + ready + holding)
                .holdingAmount(holding)
                .readyForPayoutAmount(ready)
                .paidAmount(paid)
                .platformFeeRate(PLATFORM_FEE_RATE)
                .transactions(paymentMapper.toResponseList(list))
                .build();
    }

    @Transactional
    public PaymentTransactionResponse createDispute(String payerId, DisputeCreateRequest request) {
        PaymentTransactions tx = findPayment(request.paymentId());
        if (!payerId.equals(tx.getPayerId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        if (tx.getStatus() != PaymentStatus.SUCCESS || tx.getPayoutStatus() != PayoutStatus.HOLDING) {
            throw new AppException(ErrorCode.PAYMENT_STATUS_INVALID);
        }
        Instant now = Instant.now();
        if (tx.getPayoutAvailableAt() != null && now.isAfter(tx.getPayoutAvailableAt())) {
            throw new AppException(ErrorCode.DISPUTE_WINDOW_EXPIRED);
        }
        tx.setPayoutStatus(PayoutStatus.DISPUTED);
        tx.setDisputeReason(request.reason().trim());
        tx.setDisputedAt(now);
        return paymentMapper.toResponse(paymentTransactionRepository.saveAndFlush(tx));
    }

    public List<PaymentTransactionResponse> getAllPaymentsForAdmin(PaymentStatus status) {
        List<PaymentTransactions> list = status != null
                ? paymentTransactionRepository.findByStatusOrderByCreatedAtDesc(status)
                : paymentTransactionRepository.findAllByOrderByCreatedAtDesc();
        return paymentMapper.toResponseList(list);
    }

    @Transactional
    public PaymentTransactionResponse settlePayment(String paymentId, SettlementType settlementType) {
        PaymentTransactions tx = findPayment(paymentId);
        if (tx.getStatus() != PaymentStatus.SUCCESS) {
            throw new AppException(ErrorCode.PAYMENT_STATUS_INVALID);
        }
        Instant now = Instant.now();
        tx.setSettlementType(settlementType);
        tx.setSettledAt(now);

        if (settlementType == SettlementType.COMPLETED) {
            long fee = Math.round(tx.getAmount() * PLATFORM_FEE_RATE);
            tx.setRefundAmount(0L);
            tx.setPlatformFee(fee);
            tx.setSitterEarning(tx.getAmount() - fee);
            tx.setPayoutAvailableAt(now.plus(HOLDING_DAYS, ChronoUnit.DAYS));
            tx.setPayoutStatus(PayoutStatus.HOLDING);
        } else {
            tx.setRefundAmount(tx.getAmount());
            tx.setPlatformFee(0L);
            tx.setSitterEarning(0L);
            tx.setPayoutAvailableAt(null);
            tx.setPayoutStatus(PayoutStatus.CANCELLED);
            createRefundIfMissing(tx, tx.getAmount(), RefundReason.CANCELLATION);
        }
        return paymentMapper.toResponse(paymentTransactionRepository.saveAndFlush(tx));
    }

    public List<PaymentTransactionResponse> getPayoutsForAdmin(PayoutStatus payoutStatus) {
        List<PaymentTransactions> list = payoutStatus != null
                ? paymentTransactionRepository.findByPayoutStatusOrderByCreatedAtDesc(payoutStatus)
                : paymentTransactionRepository.findByPayoutStatusInOrderByCreatedAtDesc(
                        List.of(PayoutStatus.HOLDING, PayoutStatus.READY_FOR_PAYOUT, PayoutStatus.PAID, PayoutStatus.DISPUTED)
                );
        return paymentMapper.toResponseList(list);
    }

    @Transactional
    public List<PaymentTransactionResponse> markPayoutsPaid(String adminId, PayoutMarkPaidRequest request) {
        List<PaymentTransactions> transactions = paymentTransactionRepository.findAllById(request.paymentIds());
        if (transactions.isEmpty()) {
            throw new AppException(ErrorCode.PAYMENT_NOT_FOUND);
        }
        Instant now = Instant.now();
        String transferRef = request.transferRef().trim();
        for (PaymentTransactions tx : transactions) {
            if (tx.getPayoutStatus() == PayoutStatus.PAID) {
                throw new AppException(ErrorCode.PAYOUT_ALREADY_PAID);
            }
            if (tx.getPayoutStatus() == PayoutStatus.DISPUTED) {
                throw new AppException(ErrorCode.PAYOUT_DISPUTED);
            }
            if (tx.getPayoutStatus() != PayoutStatus.READY_FOR_PAYOUT) {
                throw new AppException(ErrorCode.PAYOUT_NOT_READY);
            }
            tx.setPayoutStatus(PayoutStatus.PAID);
            tx.setPayoutPaidAt(now);
            tx.setPayoutTransferRef(transferRef);
            tx.setPayoutPaidByAdminId(adminId);
        }
        return paymentMapper.toResponseList(paymentTransactionRepository.saveAllAndFlush(transactions));
    }

    public List<PaymentTransactionResponse> getDisputesForAdmin() {
        return paymentMapper.toResponseList(
                paymentTransactionRepository.findByPayoutStatusOrderByCreatedAtDesc(PayoutStatus.DISPUTED)
        );
    }

    @Transactional
    public PaymentTransactionResponse resolveDispute(String paymentId, String adminId, DisputeResolveRequest request) {
        PaymentTransactions tx = findPayment(paymentId);
        if (tx.getPayoutStatus() != PayoutStatus.DISPUTED) {
            throw new AppException(ErrorCode.PAYMENT_STATUS_INVALID);
        }
        String winner = request.winner().trim().toUpperCase();
        tx.setDisputeNote(request.note());
        tx.setPayoutPaidByAdminId(adminId);

        if ("SITTER".equals(winner)) {
            tx.setPayoutStatus(PayoutStatus.READY_FOR_PAYOUT);
        } else if ("CUSTOMER".equals(winner)) {
            tx.setPayoutStatus(PayoutStatus.CANCELLED);
            tx.setRefundAmount(tx.getAmount());
            tx.setPlatformFee(0L);
            tx.setSitterEarning(0L);
            createRefundIfMissing(tx, tx.getAmount(), RefundReason.DISPUTE_REFUND);
        } else {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        return paymentMapper.toResponse(paymentTransactionRepository.saveAndFlush(tx));
    }

    private void createRefundIfMissing(PaymentTransactions tx, Long amount, RefundReason reason) {
        if (refundRepository.existsByPaymentTransaction_Id(tx.getId())) {
            return;
        }
        Refunds refund = Refunds.builder()
                .bookingId(tx.getBookingId())
                .paymentTransaction(tx)
                .payerId(tx.getPayerId())
                .amount(amount)
                .reason(reason)
                .method(RefundMethod.BANK_TRANSFER)
                .status(RefundStatus.PENDING)
                .build();
        refundRepository.save(refund);
    }

    private PaymentTransactions findPayment(String paymentId) {
        return paymentTransactionRepository.findById(paymentId)
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_NOT_FOUND));
    }
}
