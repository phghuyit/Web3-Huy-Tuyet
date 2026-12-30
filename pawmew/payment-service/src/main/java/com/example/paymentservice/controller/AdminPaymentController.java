package com.example.paymentservice.controller;

import com.example.paymentservice.dto.request.*;
import com.example.paymentservice.dto.response.ApiResponse;
import com.example.paymentservice.dto.response.PaymentTransactionResponse;
import com.example.paymentservice.dto.response.RefundResponse;
import com.example.paymentservice.enums.PaymentStatus;
import com.example.paymentservice.enums.PayoutStatus;
import com.example.paymentservice.enums.RefundStatus;
import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import com.example.paymentservice.service.PaymentService;
import com.example.paymentservice.service.RefundService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payment/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AdminPaymentController {

    PaymentService paymentService;
    RefundService refundService;

    @GetMapping("/payments")
    public ApiResponse<List<PaymentTransactionResponse>> getAllPayments(
            @RequestParam(required = false) PaymentStatus status
    ) {
        return ApiResponse.<List<PaymentTransactionResponse>>builder()
                .result(paymentService.getAllPaymentsForAdmin(status))
                .build();
    }

    @PatchMapping("/payments/{paymentId}/settle")
    public ApiResponse<PaymentTransactionResponse> settlePayment(
            @PathVariable String paymentId,
            @Valid @RequestBody PaymentSettleRequest request
    ) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.settlePayment(paymentId, request.settlementType()))
                .build();
    }

    @GetMapping("/payouts")
    public ApiResponse<List<PaymentTransactionResponse>> getPayouts(
            @RequestParam(required = false) PayoutStatus payoutStatus
    ) {
        return ApiResponse.<List<PaymentTransactionResponse>>builder()
                .result(paymentService.getPayoutsForAdmin(payoutStatus))
                .build();
    }

    @PatchMapping("/payouts/mark-paid")
    public ApiResponse<List<PaymentTransactionResponse>> markPayoutsPaid(
            @Valid @RequestBody PayoutMarkPaidRequest request
    ) {
        return ApiResponse.<List<PaymentTransactionResponse>>builder()
                .result(paymentService.markPayoutsPaid(currentUserId(), request))
                .build();
    }

    @GetMapping("/disputes")
    public ApiResponse<List<PaymentTransactionResponse>> getDisputes() {
        return ApiResponse.<List<PaymentTransactionResponse>>builder()
                .result(paymentService.getDisputesForAdmin())
                .build();
    }

    @PatchMapping("/disputes/{paymentId}/resolve")
    public ApiResponse<PaymentTransactionResponse> resolveDispute(
            @PathVariable String paymentId,
            @Valid @RequestBody DisputeResolveRequest request
    ) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.resolveDispute(paymentId, currentUserId(), request))
                .build();
    }

    @GetMapping("/refunds")
    public ApiResponse<List<RefundResponse>> getRefunds(
            @RequestParam(required = false) RefundStatus status
    ) {
        return ApiResponse.<List<RefundResponse>>builder()
                .result(refundService.getAllForAdmin(status))
                .build();
    }

    @PatchMapping("/refunds/{refundId}/complete")
    public ApiResponse<RefundResponse> completeRefund(
            @PathVariable String refundId,
            @Valid @RequestBody RefundCompleteRequest request
    ) {
        return ApiResponse.<RefundResponse>builder()
                .result(refundService.completeRefund(refundId, currentUserId(), request))
                .build();
    }

    @PatchMapping("/refunds/{refundId}/fail")
    public ApiResponse<RefundResponse> failRefund(
            @PathVariable String refundId,
            @Valid @RequestBody RefundFailRequest request
    ) {
        return ApiResponse.<RefundResponse>builder()
                .result(refundService.failRefund(refundId, currentUserId(), request))
                .build();
    }

    @PatchMapping("/refunds/{refundId}/reopen")
    public ApiResponse<RefundResponse> reopenRefund(
            @PathVariable String refundId,
            @Valid @RequestBody RefundReopenRequest request
    ) {
        return ApiResponse.<RefundResponse>builder()
                .result(refundService.reopenRefund(refundId, request))
                .build();
    }

    private String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }
}
