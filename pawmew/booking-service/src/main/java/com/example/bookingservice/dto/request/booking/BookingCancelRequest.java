package com.example.bookingservice.dto.request.booking;

import jakarta.validation.constraints.Size;

public record BookingCancelRequest(
        String reason,

        @Size(max = 255, message = "Thông tin nhận hoàn tiền tối đa 255 ký tự")
        String refundBankInfo
) {
}
