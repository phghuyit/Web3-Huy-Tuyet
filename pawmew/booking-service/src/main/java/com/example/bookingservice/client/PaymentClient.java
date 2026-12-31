package com.example.bookingservice.client;

import com.example.bookingservice.dto.client.BookingCancelledRequest;
import com.example.bookingservice.dto.client.RefundClientResponse;
import com.example.bookingservice.dto.response.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "payment-service", contextId = "paymentClient")
public interface PaymentClient {

    @PostMapping("api/payment/bookings/{bookingId}/cancelled")
    ApiResponse<RefundClientResponse> refundCancelledBooking(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @PathVariable("bookingId") String bookingId,
            @RequestBody BookingCancelledRequest request
    );
}
