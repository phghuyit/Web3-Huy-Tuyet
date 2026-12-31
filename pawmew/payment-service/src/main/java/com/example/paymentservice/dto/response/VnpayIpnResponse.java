package com.example.paymentservice.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

// Mẫu trả lời IPN do VNPay quy định, không bọc trong ApiResponse
public record VnpayIpnResponse(
        @JsonProperty("RspCode") String rspCode,
        @JsonProperty("Message") String message
) {
    public static final VnpayIpnResponse SUCCESS = new VnpayIpnResponse("00", "Confirm Success");
    public static final VnpayIpnResponse ORDER_NOT_FOUND = new VnpayIpnResponse("01", "Order not found");
    public static final VnpayIpnResponse ALREADY_CONFIRMED = new VnpayIpnResponse("02", "Order already confirmed");
    public static final VnpayIpnResponse INVALID_AMOUNT = new VnpayIpnResponse("04", "Invalid amount");
    public static final VnpayIpnResponse INVALID_SIGNATURE = new VnpayIpnResponse("97", "Invalid signature");
    public static final VnpayIpnResponse UNKNOWN_ERROR = new VnpayIpnResponse("99", "Unknown error");
}
