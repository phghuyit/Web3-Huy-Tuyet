package com.example.paymentservice.service;

import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import org.junit.jupiter.api.Test;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class VnpayServiceTests {

    private static final Instant CREATED = Instant.parse("2027-01-01T17:30:00Z");

    private final VnpayService service =
            new VnpayService("https://pay.test/vpcpay.html", "TESTCODE", "test-secret", "http://localhost:3000/payment/result");

    private Map<String, String> paramsOf(String url) {
        Map<String, String> params = new HashMap<>();
        UriComponentsBuilder.fromUriString(url).build().getQueryParams().forEach((key, values) ->
                params.put(key, URLDecoder.decode(values.getFirst(), StandardCharsets.UTF_8)));
        return params;
    }

    private Map<String, String> signedParams() {
        return paramsOf(service.buildPaymentUrl(
                "PM1", "BK-01", 150_000, "127.0.0.1", CREATED, CREATED.plusSeconds(900)));
    }

    @Test
    void paymentUrlHasAllRequiredParamsInVietnamTime() {
        assertThat(signedParams())
                .containsEntry("vnp_Version", "2.1.0")
                .containsEntry("vnp_Command", "pay")
                .containsEntry("vnp_TmnCode", "TESTCODE")
                .containsEntry("vnp_Amount", "15000000")
                .containsEntry("vnp_CurrCode", "VND")
                .containsEntry("vnp_OrderInfo", "Thanh toan don BK-01")
                .containsEntry("vnp_IpAddr", "127.0.0.1")
                .containsEntry("vnp_CreateDate", "20270102003000")
                .containsEntry("vnp_ExpireDate", "20270102004500")
                .containsKeys("vnp_OrderType", "vnp_Locale", "vnp_ReturnUrl", "vnp_TxnRef", "vnp_SecureHash");
    }

    @Test
    void acceptsOwnSignatureAndRejectsTampering() {
        Map<String, String> params = signedParams();
        assertThat(service.verifySignature(params)).isTrue();

        params.put("vnp_Amount", "100");
        assertThat(service.verifySignature(params)).isFalse();
    }

    @Test
    void missingSecretNeverPasses() {
        VnpayService unconfigured = new VnpayService("https://pay.test", "", "", "");
        assertThat(unconfigured.verifySignature(signedParams())).isFalse();
        assertThatThrownBy(unconfigured::requireConfigured)
                .isInstanceOfSatisfying(AppException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PAYMENT_GATEWAY_NOT_CONFIGURED));
    }
}
