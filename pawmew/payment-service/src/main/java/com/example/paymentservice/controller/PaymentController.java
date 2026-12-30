package com.example.paymentservice.controller;

import com.example.paymentservice.dto.request.DisputeCreateRequest;
import com.example.paymentservice.dto.request.PaymentCreateRequest;
import com.example.paymentservice.dto.response.ApiResponse;
import com.example.paymentservice.dto.response.PaymentTransactionResponse;
import com.example.paymentservice.dto.response.SitterEarningsResponse;
import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import com.example.paymentservice.service.PaymentService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PaymentController {

    PaymentService paymentService;

    @PostMapping("/vnpay/create")
    public ApiResponse<PaymentTransactionResponse> createVnpayPayment(
            @Valid @RequestBody PaymentCreateRequest request
    ) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.createVnpayPayment(currentAuth().getName(), request))
                .build();
    }

    @GetMapping("/vnpay/ipn")
    public ApiResponse<PaymentTransactionResponse> handleVnpayIpn(@RequestParam Map<String, String> params) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.handleVnpayCallback(params))
                .build();
    }

    @GetMapping("/vnpay/return")
    public ApiResponse<PaymentTransactionResponse> handleVnpayReturn(@RequestParam Map<String, String> params) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.handleVnpayCallback(params))
                .build();
    }

    @GetMapping("/my")
    public ApiResponse<List<PaymentTransactionResponse>> getMyPayments() {
        return ApiResponse.<List<PaymentTransactionResponse>>builder()
                .result(paymentService.getMyPayments(currentAuth().getName()))
                .build();
    }

    @GetMapping("/booking/{bookingId}")
    public ApiResponse<List<PaymentTransactionResponse>> getByBookingId(@PathVariable String bookingId) {
        Authentication auth = currentAuth();
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        return ApiResponse.<List<PaymentTransactionResponse>>builder()
                .result(paymentService.getByBookingId(bookingId, auth.getName(), isAdmin))
                .build();
    }

    @GetMapping("/sitter/earnings")
    public ApiResponse<SitterEarningsResponse> getSitterEarnings() {
        return ApiResponse.<SitterEarningsResponse>builder()
                .result(paymentService.getSitterEarnings(currentAuth().getName()))
                .build();
    }

    @PostMapping("/disputes")
    public ApiResponse<PaymentTransactionResponse> createDispute(
            @Valid @RequestBody DisputeCreateRequest request
    ) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.createDispute(currentAuth().getName(), request))
                .build();
    }

    private Authentication currentAuth() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth;
    }
}
