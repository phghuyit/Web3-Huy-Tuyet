package com.example.paymentservice.service;

import lombok.AccessLevel;
import lombok.experimental.FieldDefaults;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE)
public class VnpayService {

    @Value("${vnpay.url:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}")
    String vnpayUrl;

    @Value("${vnpay.tmn-code:}")
    String tmnCode;

    @Value("${vnpay.hash-secret:}")
    String hashSecret;

    @Value("${vnpay.return-url:}")
    String returnUrl;

    public String buildPaymentUrl(String txnRef, long amount) {
        TreeMap<String, String> params = new TreeMap<>();
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_Amount", String.valueOf(amount * 100));
        if (!isBlank(tmnCode)) {
            params.put("vnp_TmnCode", tmnCode);
        }
        if (!isBlank(returnUrl)) {
            params.put("vnp_ReturnUrl", returnUrl);
        }

        String query = buildQueryString(params);
        if (!isBlank(hashSecret)) {
            String secureHash = hmacSha512(hashSecret, query);
            return vnpayUrl + "?" + query + "&vnp_SecureHash=" + secureHash;
        }
        return vnpayUrl + "?" + query;
    }

    public boolean verifySignature(Map<String, String> rawParams) {
        if (isBlank(hashSecret)) {
            return true;
        }
        String receivedHash = rawParams.get("vnp_SecureHash");
        if (isBlank(receivedHash)) {
            return false;
        }
        TreeMap<String, String> filtered = new TreeMap<>();
        rawParams.forEach((key, value) -> {
            if (!"vnp_SecureHash".equals(key) && !"vnp_SecureHashType".equals(key) && !isBlank(value)) {
                filtered.put(key, value);
            }
        });
        String expectedHash = hmacSha512(hashSecret, buildQueryString(filtered));
        return MessageDigest.isEqual(
                expectedHash.toLowerCase().getBytes(StandardCharsets.UTF_8),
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
