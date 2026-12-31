package com.example.paymentservice.controller;

import com.example.paymentservice.dto.request.BookingCancelledRequest;
import com.example.paymentservice.dto.request.DisputeCreateRequest;
import com.example.paymentservice.dto.request.PaymentCreateRequest;
import com.example.paymentservice.dto.response.ApiResponse;
import com.example.paymentservice.dto.response.PaymentTransactionResponse;
import com.example.paymentservice.dto.response.RefundResponse;
import com.example.paymentservice.dto.response.SitterEarningsResponse;
import com.example.paymentservice.dto.response.VnpayIpnResponse;
import com.example.paymentservice.dto.response.VnpayReturnResponse;
import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import com.example.paymentservice.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PaymentController {

    PaymentService paymentService;

    @PostMapping("/vnpay/create")
    public ApiResponse<PaymentTransactionResponse> createVnpayPayment(
            @Valid @RequestBody PaymentCreateRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            HttpServletRequest httpRequest
    ) {
        return ApiResponse.<PaymentTransactionResponse>builder()
                .result(paymentService.createVnpayPayment(
                        currentAuth().getName(), authorization, clientIp(httpRequest), request))
                .build();
    }

    @GetMapping("/vnpay/ipn")
    public VnpayIpnResponse handleVnpayIpn(@RequestParam Map<String, String> params) {
        // VNPay luôn cần HTTP 200 kèm RspCode; mã 99 để VNPay gọi lại sau
        try {
            return paymentService.handleVnpayIpn(params);
        } catch (Exception ex) {
            log.error("Failed to process VNPay IPN for txnRef {}", params.get("vnp_TxnRef"), ex);
            return VnpayIpnResponse.UNKNOWN_ERROR;
        }
    }

    @GetMapping("/vnpay/return")
    public ApiResponse<VnpayReturnResponse> getVnpayReturn(@RequestParam Map<String, String> params) {
        return ApiResponse.<VnpayReturnResponse>builder()
                .result(paymentService.getVnpayReturn(params))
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

    // booking-service gọi khi khách hoặc bảo mẫu hủy đơn đã thanh toán; result là null nếu đơn không có giao dịch thành công
    @PostMapping("/bookings/{bookingId}/cancelled")
    public ApiResponse<RefundResponse> refundCancelledBooking(
            @PathVariable String bookingId,
            @Valid @RequestBody BookingCancelledRequest request
    ) {
        return ApiResponse.<RefundResponse>builder()
                .result(paymentService.refundCancelledBooking(bookingId, request))
                .build();
    }

    // Request đi qua api-gateway nên IP của khách nằm trong X-Forwarded-For
    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = forwarded != null ? forwarded.split(",")[0].trim() : request.getRemoteAddr();
        return ip != null && ip.matches("[0-9a-fA-F.:]{7,45}") ? ip : "127.0.0.1";
    }

    private Authentication currentAuth() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth;
    }
}
