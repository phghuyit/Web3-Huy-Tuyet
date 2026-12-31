package com.example.paymentservice.service;

import com.example.paymentservice.client.BookingClient;
import com.example.paymentservice.client.ServiceTokenProvider;
import com.example.paymentservice.dto.client.BookingClientResponse;
import com.example.paymentservice.dto.request.BookingCancelledRequest;
import com.example.paymentservice.dto.request.DisputeCreateRequest;
import com.example.paymentservice.dto.request.DisputeResolveRequest;
import com.example.paymentservice.dto.request.PaymentCreateRequest;
import com.example.paymentservice.dto.request.PayoutMarkPaidRequest;
import com.example.paymentservice.dto.response.ApiResponse;
import com.example.paymentservice.dto.response.PaymentTransactionResponse;
import com.example.paymentservice.dto.response.RefundResponse;
import com.example.paymentservice.dto.response.SitterEarningsResponse;
import com.example.paymentservice.dto.response.VnpayIpnResponse;
import com.example.paymentservice.dto.response.VnpayReturnResponse;
import com.example.paymentservice.entity.PaymentTransactions;
import com.example.paymentservice.entity.Refunds;
import com.example.paymentservice.enums.*;
import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import com.example.paymentservice.mapper.PaymentMapper;
import com.example.paymentservice.mapper.RefundMapper;
import com.example.paymentservice.notification.AdminNotifier;
import com.example.paymentservice.repository.PaymentTransactionRepository;
import com.example.paymentservice.repository.RefundRepository;
import feign.FeignException;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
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
    static final double LATE_CANCEL_REFUND_RATE = 0.95;
    static final long HOLDING_DAYS = 3L;
    static final long LINK_MINUTES = 15L;
    static final String BOOKING_AWAITING_PAYMENT = "AWAITING_PAYMENT";

    PaymentTransactionRepository paymentTransactionRepository;
    RefundRepository refundRepository;
    PaymentMapper paymentMapper;
    RefundMapper refundMapper;
    VnpayService vnpayService;
    BookingClient bookingClient;
    ServiceTokenProvider serviceTokenProvider;
    AdminNotifier adminNotifier;

    // Không giữ kết nối DB trong lúc gọi sang booking-service; mỗi lệnh repository tự mở transaction
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public PaymentTransactionResponse createVnpayPayment(
            String payerId, String authorization, String ipAddress, PaymentCreateRequest request
    ) {
        vnpayService.requireConfigured();
        BookingClientResponse booking = fetchBooking(authorization, request.bookingId());
        if (!payerId.equals(booking.customerId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        if (paymentTransactionRepository.existsByBookingIdAndStatus(booking.id(), PaymentStatus.SUCCESS)) {
            throw new AppException(ErrorCode.PAYMENT_ALREADY_PAID);
        }
        Instant now = Instant.now();
        Instant bookingExpiry = booking.paymentExpiresAt();
        if (!BOOKING_AWAITING_PAYMENT.equals(booking.status())
                || (bookingExpiry != null && !bookingExpiry.isAfter(now))) {
            throw new AppException(ErrorCode.PAYMENT_BOOKING_NOT_PAYABLE);
        }

        // Link không được sống lâu hơn thời hạn giữ chỗ của đơn
        Instant expiresAt = now.plus(LINK_MINUTES, ChronoUnit.MINUTES);
        if (bookingExpiry != null && bookingExpiry.isBefore(expiresAt)) {
            expiresAt = bookingExpiry;
        }
        String txnRef = "PM" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase();

        PaymentTransactions tx = PaymentTransactions.builder()
                .bookingId(booking.id())
                .bookingCode(booking.bookingCode())
                .payerId(payerId)
                .sitterId(booking.sitterId())
                .amount(booking.totalAmount())
                .paymentMethod(PaymentMethod.VNPAY)
                .vnpTxnRef(txnRef)
                .status(PaymentStatus.PENDING)
                .linkExpiresAt(expiresAt)
                .payoutStatus(PayoutStatus.NONE)
                .build();

        PaymentTransactions saved = paymentTransactionRepository.saveAndFlush(tx);
        PaymentTransactionResponse response = paymentMapper.toResponse(saved);
        response.setPaymentUrl(vnpayService.buildPaymentUrl(
                txnRef, saved.getBookingCode(), saved.getAmount(), ipAddress, now, expiresAt));
        return response;
    }

    // Nơi duy nhất được đổi trạng thái giao dịch theo kết quả VNPay
    @Transactional
    public VnpayIpnResponse handleVnpayIpn(Map<String, String> params) {
        if (!vnpayService.verifySignature(params)) {
            return VnpayIpnResponse.INVALID_SIGNATURE;
        }
        String txnRef = params.get("vnp_TxnRef");
        String bookingId = paymentTransactionRepository.findBookingIdByVnpTxnRef(txnRef).orElse(null);
        if (bookingId == null) {
            return VnpayIpnResponse.ORDER_NOT_FOUND;
        }
        // Khóa mọi giao dịch của đơn để hai IPN đến cùng lúc không cùng được ghi SUCCESS
        List<PaymentTransactions> bookingPayments = paymentTransactionRepository.lockByBookingId(bookingId);
        PaymentTransactions tx = bookingPayments.stream()
                .filter(p -> p.getVnpTxnRef().equals(txnRef))
                .findFirst()
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_NOT_FOUND));

        if (!String.valueOf(tx.getAmount() * 100).equals(params.get("vnp_Amount"))) {
            return VnpayIpnResponse.INVALID_AMOUNT;
        }
        if (tx.getStatus() != PaymentStatus.PENDING) {
            return VnpayIpnResponse.ALREADY_CONFIRMED;
        }

        String responseCode = params.get("vnp_ResponseCode");
        String transactionNo = params.get("vnp_TransactionNo");
        // Khách hủy thì VNPay gửi "0"; cột này là unique nên không lưu
        tx.setVnpTransactionNo("0".equals(transactionNo) ? null : transactionNo);
        tx.setVnpResponseCode(responseCode);
        tx.setVnpBankCode(params.get("vnp_BankCode"));
        tx.setRawIpn(params.toString());

        if ("00".equals(responseCode) && "00".equals(params.get("vnp_TransactionStatus"))) {
            boolean alreadyPaid = bookingPayments.stream().anyMatch(p -> p.getStatus() == PaymentStatus.SUCCESS);
            tx.setPaidAt(Instant.now());
            if (alreadyPaid) {
                markForRefund(tx, PaymentStatus.DUPLICATE, RefundReason.DUPLICATE_PAYMENT);
            } else if (confirmBooking(bookingId)) {
                tx.setStatus(PaymentStatus.SUCCESS);
            } else {
                markForRefund(tx, PaymentStatus.ORPHANED, RefundReason.ORPHANED_PAYMENT);
            }
        } else {
            tx.setStatus(PaymentStatus.FAILED);
        }
        paymentTransactionRepository.saveAndFlush(tx);
        return VnpayIpnResponse.SUCCESS;
    }

    // Trình duyệt quay về: chỉ đọc kết quả để hiển thị, không đổi dữ liệu
    public VnpayReturnResponse getVnpayReturn(Map<String, String> params) {
        if (!vnpayService.verifySignature(params)) {
            throw new AppException(ErrorCode.PAYMENT_SIGNATURE_INVALID);
        }
        PaymentTransactions tx = paymentTransactionRepository.findByVnpTxnRef(params.get("vnp_TxnRef"))
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_NOT_FOUND));
        return new VnpayReturnResponse(
                tx.getBookingId(), tx.getBookingCode(), tx.getAmount(), tx.getStatus(), params.get("vnp_ResponseCode"));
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
        adminNotifier.send(
                "dispute:" + tx.getId() + ":" + now.toEpochMilli(),
                "DISPUTE_OPENED",
                "Khách vừa khiếu nại",
                "Đơn " + tx.getBookingCode() + " bị khiếu nại. Tiền của bảo mẫu đang được giữ lại.",
                "PAYMENT",
                tx.getId());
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
        applySettlement(tx, settlementType, null);
        return paymentMapper.toResponse(paymentTransactionRepository.saveAndFlush(tx));
    }

    // Gọi lại nhiều lần vẫn chỉ có một phiếu hoàn, để booking-service thử lại được khi mất kết nối giữa chừng
    @Transactional
    public RefundResponse refundCancelledBooking(String bookingId, BookingCancelledRequest request) {
        if (request.settlementType() == SettlementType.COMPLETED) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        PaymentTransactions tx = paymentTransactionRepository.lockByBookingId(bookingId).stream()
                .filter(p -> p.getStatus() == PaymentStatus.SUCCESS)
                .findFirst()
                .orElse(null);
        if (tx == null) {
            return null;
        }
        if (tx.getSettlementType() == null) {
            applySettlement(tx, request.settlementType(), request.refundBankInfo());
            paymentTransactionRepository.saveAndFlush(tx);
        }
        return refundRepository.findByPaymentTransaction_Id(tx.getId())
                .map(refundMapper::toResponse)
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_STATUS_INVALID));
    }

    private void applySettlement(PaymentTransactions tx, SettlementType settlementType, String refundBankInfo) {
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
            // Khách hủy sát giờ được hoàn 95%, phần còn lại PawMew giữ; các trường hợp hủy khác hoàn đủ
            long refund = settlementType == SettlementType.CUSTOMER_CANCEL_LATE
                    ? Math.round(tx.getAmount() * LATE_CANCEL_REFUND_RATE)
                    : tx.getAmount();
            tx.setRefundAmount(refund);
            tx.setPlatformFee(tx.getAmount() - refund);
            tx.setSitterEarning(0L);
            tx.setPayoutAvailableAt(null);
            tx.setPayoutStatus(PayoutStatus.CANCELLED);
            createRefundIfMissing(tx, refund, RefundReason.CANCELLATION, refundBankInfo);
        }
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
            createRefundIfMissing(tx, tx.getAmount(), RefundReason.DISPUTE_REFUND, null);
        } else {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        return paymentMapper.toResponse(paymentTransactionRepository.saveAndFlush(tx));
    }

    private BookingClientResponse fetchBooking(String authorization, String bookingId) {
        try {
            ApiResponse<BookingClientResponse> response = bookingClient.getBookingById(authorization, bookingId);
            if (response == null || response.getResult() == null) {
                throw new AppException(ErrorCode.PAYMENT_BOOKING_NOT_FOUND);
            }
            return response.getResult();
        } catch (FeignException.NotFound ex) {
            throw new AppException(ErrorCode.PAYMENT_BOOKING_NOT_FOUND, ex);
        } catch (FeignException ex) {
            throw new AppException(ErrorCode.BOOKING_SERVICE_UNAVAILABLE, ex);
        }
    }

    // false: đơn đã hủy, hết hạn hoặc không còn, phải hoàn tiền.
    // Lỗi kết nối thì ném ra để hủy transaction; IPN trả mã 99 và VNPay sẽ gọi lại.
    private boolean confirmBooking(String bookingId) {
        try {
            bookingClient.confirmBooking(serviceTokenProvider.bearerToken(), bookingId);
            return true;
        } catch (FeignException.Conflict | FeignException.NotFound ex) {
            return false;
        }
    }

    private void markForRefund(PaymentTransactions tx, PaymentStatus status, RefundReason reason) {
        tx.setStatus(status);
        tx.setRefundAmount(tx.getAmount());
        createRefundIfMissing(tx, tx.getAmount(), reason, null);
        String cause = reason == RefundReason.DUPLICATE_PAYMENT ? "khách thanh toán trùng" : "tiền về khi đơn không còn hiệu lực";
        adminNotifier.send(
                "refund:" + tx.getId(),
                "REFUND_NEEDED",
                "Cần hoàn tiền cho khách",
                "Đơn " + tx.getBookingCode() + ": " + cause + ".",
                "PAYMENT",
                tx.getId());
    }

    private void createRefundIfMissing(
            PaymentTransactions tx, Long amount, RefundReason reason, String refundBankInfo
    ) {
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
                .refundBankInfo(refundBankInfo == null || refundBankInfo.isBlank() ? null : refundBankInfo.trim())
                .build();
        refundRepository.save(refund);
    }

    private PaymentTransactions findPayment(String paymentId) {
        return paymentTransactionRepository.findById(paymentId)
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_NOT_FOUND));
    }
}
