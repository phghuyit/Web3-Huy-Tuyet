package com.example.paymentservice.client;

import com.example.paymentservice.dto.client.BookingClientResponse;
import com.example.paymentservice.dto.response.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "booking-service", contextId = "bookingClient")
public interface BookingClient {

    // booking-service yêu cầu đăng nhập nên chuyển tiếp token của khách
    @GetMapping("api/bookings/booking/{bookingId}")
    ApiResponse<BookingClientResponse> getBookingById(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @PathVariable("bookingId") String bookingId
    );

    // Gọi bằng token nội bộ của payment-service, không phải token của khách
    @PostMapping("api/bookings/{bookingId}/confirm")
    ApiResponse<BookingClientResponse> confirmBooking(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @PathVariable("bookingId") String bookingId
    );
}
