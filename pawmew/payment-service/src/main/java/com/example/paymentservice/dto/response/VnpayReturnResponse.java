package com.example.paymentservice.dto.response;

import com.example.paymentservice.enums.PaymentStatus;

// API công khai nên chỉ trả thông tin đủ để hiện kết quả.
// status là trạng thái trong DB: PENDING nghĩa là chưa nhận được IPN.
public record VnpayReturnResponse(
        String bookingId,
        String bookingCode,
        Long amount,
        PaymentStatus status,
        String vnpResponseCode
) {
}
