package com.example.bookingservice.controller;

import com.example.bookingservice.dto.request.booking.AdminBookingStatusRequest;
import com.example.bookingservice.dto.request.booking.BookingCancelRequest;
import com.example.bookingservice.dto.request.booking.BookingCreationRequest;
import com.example.bookingservice.dto.response.ApiResponse;
import com.example.bookingservice.dto.response.BookingResponse;
import com.example.bookingservice.enums.BookingStatus;
import com.example.bookingservice.enums.CancelBy;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
import com.example.bookingservice.service.BookingService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingController {

    BookingService bookingService;

    @GetMapping("/booking/{bookingId}")
    public ApiResponse<BookingResponse> getBookingById(@PathVariable String bookingId) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.getBookingById(bookingId))
                .build();
    }

    @GetMapping("/my")
    public ApiResponse<List<BookingResponse>> getMyBookings() {
        return ApiResponse.<List<BookingResponse>>builder()
                .result(bookingService.getMyBookings(currentUserId()))
                .build();
    }

    @GetMapping("/sitter/my")
    public ApiResponse<List<BookingResponse>> getSitterBookings() {
        return ApiResponse.<List<BookingResponse>>builder()
                .result(bookingService.getSitterBookings(currentUserId()))
                .build();
    }

    @PostMapping("/create")
    public ApiResponse<BookingResponse> createBooking(@RequestBody @Valid BookingCreationRequest request) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.createBooking(currentUserId(), request))
                .build();
    }

    @PatchMapping("/{bookingId}/accept")
    public ApiResponse<BookingResponse> acceptBooking(@PathVariable String bookingId) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.acceptBooking(currentUserId(), bookingId))
                .build();
    }

    @PatchMapping("/{bookingId}/reject")
    public ApiResponse<BookingResponse> rejectBooking(
            @PathVariable String bookingId,
            @RequestBody(required = false) BookingCancelRequest request
    ) {
        String reason = request != null ? request.reason() : null;
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.rejectBooking(currentUserId(), bookingId, reason))
                .build();
    }

    @PatchMapping("/{bookingId}/cancel")
    public ApiResponse<BookingResponse> cancelBooking(
            @PathVariable String bookingId,
            @Valid @RequestBody(required = false) BookingCancelRequest request
    ) {
        String userId = currentUserId();
        BookingResponse existing = bookingService.getBookingById(bookingId);
        CancelBy cancelBy;
        if (userId.equals(existing.getCustomerId())) {
            cancelBy = CancelBy.CUSTOMER;
        } else if (userId.equals(existing.getSitterId())) {
            cancelBy = CancelBy.SITTER;
        } else {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        String reason = request != null ? request.reason() : null;
        // Tài khoản nhận tiền là của khách nên không nhận từ bảo mẫu
        String refundBankInfo = request != null && cancelBy == CancelBy.CUSTOMER ? request.refundBankInfo() : null;
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.cancelBooking(userId, bookingId, cancelBy, reason, refundBankInfo))
                .build();
    }

    @PostMapping("/{bookingId}/confirm")
    public ApiResponse<BookingResponse> confirmBooking(@PathVariable String bookingId) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.confirmBooking(bookingId))
                .build();
    }

    @PatchMapping("/{bookingId}/start")
    public ApiResponse<BookingResponse> startBooking(@PathVariable String bookingId) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.startBooking(currentUserId(), bookingId))
                .build();
    }

    @PatchMapping("/{bookingId}/complete")
    public ApiResponse<BookingResponse> completeBooking(@PathVariable String bookingId) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.completeBooking(currentUserId(), bookingId))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin")
    public ApiResponse<List<BookingResponse>> getAllBookingsForAdmin(
            @RequestParam(required = false) BookingStatus status
    ) {
        return ApiResponse.<List<BookingResponse>>builder()
                .result(bookingService.getAllBookingsForAdmin(status))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/admin/{bookingId}/status")
    public ApiResponse<BookingResponse> updateBookingStatusByAdmin(
            @PathVariable String bookingId,
            @Valid @RequestBody AdminBookingStatusRequest request
    ) {
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.updateStatusByAdmin(bookingId, request.status(), request.reason()))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/admin/{bookingId}/cancel")
    public ApiResponse<BookingResponse> cancelBookingByAdmin(
            @PathVariable String bookingId,
            @RequestBody(required = false) BookingCancelRequest request
    ) {
        String reason = request != null ? request.reason() : null;
        return ApiResponse.<BookingResponse>builder()
                .result(bookingService.cancelBooking(currentUserId(), bookingId, CancelBy.ADMIN, reason, null))
                .build();
    }

    private String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }
}
