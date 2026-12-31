package com.example.paymentservice.service;

import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class VnpayService {

    // VNPay nhận thời gian theo giờ Việt Nam
    private static final DateTimeFormatter VNPAY_TIME =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final String vnpayUrl;
    private final String tmnCode;
    private final String hashSecret;
    private final String returnUrl;

    public VnpayService(
            @Value("${vnpay.url}") String vnpayUrl,
            @Value("${vnpay.tmn-code}") String tmnCode,
            @Value("${vnpay.hash-secret}") String hashSecret,
            @Value("${vnpay.return-url}") String returnUrl
    ) {
        this.vnpayUrl = vnpayUrl;
        this.tmnCode = tmnCode;
        this.hashSecret = hashSecret;
        this.returnUrl = returnUrl;
    }

    public void requireConfigured() {
        if (isBlank(tmnCode) || isBlank(hashSecret) || isBlank(returnUrl)) {
            throw new AppException(ErrorCode.PAYMENT_GATEWAY_NOT_CONFIGURED);
        }
    }

    public String buildPaymentUrl(
            String txnRef, String bookingCode, long amount, String ipAddress, Instant createdAt, Instant expiresAt
    ) {
        requireConfigured();
        TreeMap<String, String> params = new TreeMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", tmnCode);
        params.put("vnp_Amount", String.valueOf(amount * 100));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", "Thanh toan don " + bookingCode); // VNPay yêu cầu không dấu
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", returnUrl);
        params.put("vnp_IpAddr", ipAddress);
        params.put("vnp_CreateDate", VNPAY_TIME.format(createdAt));
        params.put("vnp_ExpireDate", VNPAY_TIME.format(expiresAt));

        String query = buildQueryString(params);
        return vnpayUrl + "?" + query + "&vnp_SecureHash=" + hmacSha512(hashSecret, query);
    }

    public boolean verifySignature(Map<String, String> rawParams) {
        String receivedHash = rawParams.get("vnp_SecureHash");
        // Thiếu khóa bí mật thì không thể xác minh, phải coi là không hợp lệ
        if (isBlank(hashSecret) || isBlank(receivedHash)) {
            return false;
        }
        TreeMap<String, String> filtered = new TreeMap<>();
        rawParams.forEach((key, value) -> {
            if (key.startsWith("vnp_") && !"vnp_SecureHash".equals(key)
                    && !"vnp_SecureHashType".equals(key) && !isBlank(value)) {
                filtered.put(key, value);
            }
        });
        String expectedHash = hmacSha512(hashSecret, buildQueryString(filtered));
        return MessageDigest.isEqual(
                expectedHash.getBytes(StandardCharsets.UTF_8),
                receivedHash.toLowerCase().getBytes(StandardCharsets.UTF_8)
        );
    }

    private String buildQueryString(Map<String, String> params) {
        return params.entrySet().stream()
                .map(e -> encode(e.getKey()) + "=" + encode(e.getValue()))
                .collect(Collectors.joining("&"));
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.US_ASCII);
    }

    private String hmacSha512(String key, String data) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA512");
            hmac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(bytes.length * 2);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign VNPay payload", ex);
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
