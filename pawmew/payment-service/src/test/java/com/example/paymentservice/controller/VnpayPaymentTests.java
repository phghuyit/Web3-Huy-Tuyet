package com.example.paymentservice.controller;

import com.example.paymentservice.client.BookingClient;
import com.example.paymentservice.dto.client.BookingClientResponse;
import com.example.paymentservice.dto.response.ApiResponse;
import com.example.paymentservice.entity.PaymentTransactions;
import com.example.paymentservice.enums.PaymentStatus;
import com.example.paymentservice.notification.AdminNotifier;
import com.example.paymentservice.repository.PaymentTransactionRepository;
import com.example.paymentservice.repository.RefundRepository;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import feign.FeignException;
import feign.Request;
import feign.Response;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.HexFormat;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.startsWith;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Chạy trên PostgreSQL local; mỗi test dùng bookingId riêng và tự xóa dữ liệu đã tạo
@SpringBootTest(properties = {
        "vnpay.tmn-code=TESTCODE",
        "vnpay.hash-secret=" + VnpayPaymentTests.SECRET,
        "vnpay.return-url=http://localhost:3000/payment/result"
})
@AutoConfigureMockMvc
class VnpayPaymentTests {

    static final String SECRET = "test-secret";

    @Autowired
    MockMvc mockMvc;
    @Autowired
    PaymentTransactionRepository payments;
    @Autowired
    RefundRepository refunds;
    @Value("${jwt.signer-key}")
    String signerKey;
    @MockitoBean
    BookingClient bookingClient;
    @MockitoBean
    AdminNotifier adminNotifier; // không gửi thông báo thử vào hộp thư admin thật

    private final String bookingId = UUID.randomUUID().toString();

    @AfterEach
    void cleanUp() {
        // refunds bị xóa theo nhờ ON DELETE CASCADE
        payments.deleteAll(payments.findByBookingIdOrderByCreatedAtDesc(bookingId));
    }

    private void bookingIs(String status, Instant paymentExpiresAt) {
        when(bookingClient.getBookingById(any(), eq(bookingId))).thenReturn(
                ApiResponse.<BookingClientResponse>builder()
                        .result(new BookingClientResponse(
                                bookingId, "BK-TEST", "customer-1", "sitter-1", 250_000L, status, paymentExpiresAt))
                        .build());
    }

    private String tokenFor(String userId) throws Exception {
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject(userId)
                .expirationTime(Date.from(Instant.now().plusSeconds(300)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        return token.serialize();
    }

    private ResultActions create(String userId) throws Exception {
        // amount=1 giả lập khách tự sửa số tiền
        return mockMvc.perform(post("/api/payment/vnpay/create")
                .header("Authorization", "Bearer " + tokenFor(userId))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"bookingId\":\"" + bookingId + "\",\"amount\":1}"));
    }

    private PaymentTransactions pending() {
        return payments.saveAndFlush(PaymentTransactions.builder()
                .bookingId(bookingId).bookingCode("BK-TEST").payerId("customer-1").sitterId("sitter-1")
                .amount(250_000L)
                .vnpTxnRef("T" + UUID.randomUUID())
                .linkExpiresAt(Instant.now().plusSeconds(900))
                .build());
    }

    private Map<String, String> callback(PaymentTransactions tx, String code, String transactionNo) {
        return new TreeMap<>(Map.of(
                "vnp_TxnRef", tx.getVnpTxnRef(),
                "vnp_Amount", String.valueOf(tx.getAmount() * 100),
                "vnp_ResponseCode", code,
                "vnp_TransactionStatus", code,
                "vnp_TransactionNo", transactionNo,
                "vnp_BankCode", "NCB",
                "vnp_OrderInfo", "Thanh toan don BK-TEST"));
    }

    private ResultActions call(String path, Map<String, String> params) throws Exception {
        String query = new TreeMap<>(params).entrySet().stream()
                .map(e -> e.getKey() + "=" + URLEncoder.encode(e.getValue(), StandardCharsets.US_ASCII))
                .collect(Collectors.joining("&"));
        Mac mac = Mac.getInstance("HmacSHA512");
        mac.init(new SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
        MockHttpServletRequestBuilder request = get("/api/payment/vnpay/" + path)
                .param("vnp_SecureHash", HexFormat.of().formatHex(mac.doFinal(query.getBytes(StandardCharsets.UTF_8))));
        params.forEach(request::param);
        return mockMvc.perform(request);
    }

    private void ipnReturns(Map<String, String> params, String rspCode) throws Exception {
        call("ipn", params).andExpect(status().isOk())
                .andExpect(jsonPath("$.RspCode").value(rspCode))
                .andExpect(jsonPath("$.Message").isNotEmpty());
    }

    private PaymentTransactions reload(PaymentTransactions tx) {
        return payments.findById(tx.getId()).orElseThrow();
    }

    @Test
    void createUsesAmountFromBookingNotFromClient() throws Exception {
        bookingIs("AWAITING_PAYMENT", Instant.now().plusSeconds(3600));
        create("customer-1").andExpect(status().isOk())
                .andExpect(jsonPath("$.result.amount").value(250_000))
                .andExpect(jsonPath("$.result.paymentUrl", containsString("vnp_Amount=25000000&")));
    }

    @Test
    void createRejectsOtherCustomersAndUnpayableBookings() throws Exception {
        bookingIs("AWAITING_PAYMENT", Instant.now().plusSeconds(3600));
        create("someone-else").andExpect(status().isForbidden());

        bookingIs("CANCELLED", Instant.now().plusSeconds(3600));
        create("customer-1").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(6009));

        bookingIs("AWAITING_PAYMENT", Instant.now().minusSeconds(1));
        create("customer-1").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(6009));

        assertThat(payments.findByBookingIdOrderByCreatedAtDesc(bookingId)).isEmpty();
    }

    @Test
    void ipnMarksSuccessOnceAndAcknowledgesRepeats() throws Exception {
        PaymentTransactions tx = pending();
        String transactionNo = UUID.randomUUID().toString();
        ipnReturns(callback(tx, "00", transactionNo), "00");
        assertThat(reload(tx).getStatus()).isEqualTo(PaymentStatus.SUCCESS);
        assertThat(reload(tx).getPaidAt()).isNotNull();

        ipnReturns(callback(tx, "00", transactionNo), "02");
    }

    @Test
    void ipnRejectsBadSignatureWrongAmountAndUnknownOrder() throws Exception {
        PaymentTransactions tx = pending();
        mockMvc.perform(get("/api/payment/vnpay/ipn")
                        .param("vnp_TxnRef", tx.getVnpTxnRef()).param("vnp_SecureHash", "abc"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.RspCode").value("97"));

        Map<String, String> wrongAmount = callback(tx, "00", "1");
        wrongAmount.put("vnp_Amount", "100");
        ipnReturns(wrongAmount, "04");

        Map<String, String> unknown = callback(tx, "00", "1");
        unknown.put("vnp_TxnRef", "NOPE");
        ipnReturns(unknown, "01");

        assertThat(reload(tx).getStatus()).isEqualTo(PaymentStatus.PENDING);
    }

    @Test
    void cancelledTwiceDoesNotBreakUniqueTransactionNo() throws Exception {
        PaymentTransactions first = pending();
        PaymentTransactions second = pending();
        ipnReturns(callback(first, "24", "0"), "00");
        ipnReturns(callback(second, "24", "0"), "00");
        assertThat(reload(first).getStatus()).isEqualTo(PaymentStatus.FAILED);
        assertThat(reload(second).getStatus()).isEqualTo(PaymentStatus.FAILED);
    }

    @Test
    void payingTwiceCreatesRefund() throws Exception {
        PaymentTransactions first = pending();
        PaymentTransactions second = pending();
        ipnReturns(callback(first, "00", UUID.randomUUID().toString()), "00");
        ipnReturns(callback(second, "00", UUID.randomUUID().toString()), "00");
        assertThat(reload(second).getStatus()).isEqualTo(PaymentStatus.DUPLICATE);
        assertThat(refunds.existsByPaymentTransaction_Id(second.getId())).isTrue();
        assertThat(refunds.existsByPaymentTransaction_Id(first.getId())).isFalse();
    }

    private FeignException bookingError(int status) {
        return FeignException.errorStatus("confirmBooking", Response.builder()
                .status(status)
                .request(Request.create(Request.HttpMethod.POST, "/confirm", Map.of(), null, StandardCharsets.UTF_8, null))
                .headers(Map.of())
                .build());
    }

    @Test
    void successConfirmsBookingButCancelledPaymentDoesNot() throws Exception {
        ipnReturns(callback(pending(), "24", "0"), "00");
        verify(bookingClient, never()).confirmBooking(any(), any());

        ipnReturns(callback(pending(), "00", UUID.randomUUID().toString()), "00");
        verify(bookingClient).confirmBooking(startsWith("Bearer "), eq(bookingId));
    }

    @Test
    void payingForCancelledBookingCreatesRefund() throws Exception {
        when(bookingClient.confirmBooking(any(), eq(bookingId))).thenThrow(bookingError(409));
        PaymentTransactions tx = pending();
        ipnReturns(callback(tx, "00", UUID.randomUUID().toString()), "00");
        assertThat(reload(tx).getStatus()).isEqualTo(PaymentStatus.ORPHANED);
        assertThat(reload(tx).getRefundAmount()).isEqualTo(250_000L);
        assertThat(refunds.existsByPaymentTransaction_Id(tx.getId())).isTrue();
    }

    @Test
    void bookingServiceDownKeepsPendingSoVnpayRetries() throws Exception {
        when(bookingClient.confirmBooking(any(), eq(bookingId))).thenThrow(bookingError(503)).thenReturn(null);
        PaymentTransactions tx = pending();
        Map<String, String> params = callback(tx, "00", UUID.randomUUID().toString());
        ipnReturns(params, "99");
        assertThat(reload(tx).getStatus()).isEqualTo(PaymentStatus.PENDING);

        ipnReturns(params, "00");
        assertThat(reload(tx).getStatus()).isEqualTo(PaymentStatus.SUCCESS);
    }

    @Test
    void returnPageOnlyReads() throws Exception {
        PaymentTransactions tx = pending();
        call("return", callback(tx, "00", "1")).andExpect(status().isOk())
                .andExpect(jsonPath("$.result.status").value("PENDING"))
                .andExpect(jsonPath("$.result.payerId").doesNotExist());
        assertThat(reload(tx).getStatus()).isEqualTo(PaymentStatus.PENDING);
    }

    private ResultActions cancelled(String scope, String settlementType) throws Exception {
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject("booking-service").claim("scope", scope)
                .expirationTime(Date.from(Instant.now().plusSeconds(60)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        return mockMvc.perform(post("/api/payment/bookings/" + bookingId + "/cancelled")
                .header("Authorization", "Bearer " + token.serialize())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"settlementType\":\"" + settlementType + "\",\"refundBankInfo\":\" NCB - 123 - A \"}"));
    }

    private PaymentTransactions paid() {
        PaymentTransactions tx = pending();
        tx.setStatus(PaymentStatus.SUCCESS);
        return payments.saveAndFlush(tx);
    }

    @Test
    void cancelledBookingGetsOneFullRefundWithBankInfo() throws Exception {
        PaymentTransactions tx = paid();
        cancelled("CUSTOMER", "CUSTOMER_CANCEL_FREE").andExpect(status().isForbidden());
        cancelled("ADMIN", "CUSTOMER_CANCEL_FREE").andExpect(status().isForbidden());
        assertThat(refunds.existsByPaymentTransaction_Id(tx.getId())).isFalse();

        cancelled("BOOKING_SERVICE", "CUSTOMER_CANCEL_FREE").andExpect(status().isOk())
                .andExpect(jsonPath("$.result.amount").value(250_000))
                .andExpect(jsonPath("$.result.status").value("PENDING"))
                .andExpect(jsonPath("$.result.refundBankInfo").value("NCB - 123 - A"));
        // Gọi lại với loại khác không đổi số tiền và không tạo thêm phiếu
        cancelled("BOOKING_SERVICE", "CUSTOMER_CANCEL_LATE").andExpect(status().isOk())
                .andExpect(jsonPath("$.result.amount").value(250_000));
        assertThat(reload(tx).getPayoutStatus()).isEqualTo(com.example.paymentservice.enums.PayoutStatus.CANCELLED);
    }

    @Test
    void lateCancellationRefunds95Percent() throws Exception {
        PaymentTransactions tx = paid();
        cancelled("BOOKING_SERVICE", "CUSTOMER_CANCEL_LATE").andExpect(status().isOk())
                .andExpect(jsonPath("$.result.amount").value(237_500));
        assertThat(reload(tx).getRefundAmount()).isEqualTo(237_500L);
        assertThat(reload(tx).getPlatformFee()).isEqualTo(12_500L);
        assertThat(reload(tx).getSitterEarning()).isZero();
    }

    @Test
    void cancelledBookingWithoutPaymentHasNoRefund() throws Exception {
        PaymentTransactions tx = pending();
        cancelled("BOOKING_SERVICE", "CUSTOMER_CANCEL_FREE").andExpect(status().isOk())
                .andExpect(jsonPath("$.result.id").doesNotExist());
        assertThat(refunds.existsByPaymentTransaction_Id(tx.getId())).isFalse();
    }

    @Test
    void adminAddsBankInfoToPendingRefund() throws Exception {
        PaymentTransactions tx = paid();
        cancelled("BOOKING_SERVICE", "SITTER_CANCEL").andExpect(status().isOk());
        String refundId = refunds.findByPaymentTransaction_Id(tx.getId()).orElseThrow().getId();
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject("admin-1").claim("scope", "ADMIN")
                .expirationTime(Date.from(Instant.now().plusSeconds(60)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .patch("/api/payment/admin/refunds/" + refundId + "/reopen")
                        .header("Authorization", "Bearer " + token.serialize())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refundBankInfo\":\"VCB - 456 - B\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result.status").value("PENDING"))
                .andExpect(jsonPath("$.result.refundBankInfo").value("VCB - 456 - B"));
    }
}
