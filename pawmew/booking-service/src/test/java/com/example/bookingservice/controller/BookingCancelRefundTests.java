package com.example.bookingservice.controller;

import com.example.bookingservice.client.PaymentClient;
import com.example.bookingservice.dto.client.BookingCancelledRequest;
import com.example.bookingservice.dto.client.RefundClientResponse;
import com.example.bookingservice.dto.response.ApiResponse;
import com.example.bookingservice.enums.BookingStatus;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.notification.AdminNotifier;
import com.example.bookingservice.repository.BookingRepository;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import feign.FeignException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.Instant;
import java.util.Date;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.startsWith;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.seed.enabled=false")
@AutoConfigureMockMvc
class BookingCancelRefundTests {

    @Autowired
    MockMvc mockMvc;
    @Value("${jwt.signer-key}")
    String signerKey;
    @MockitoBean
    BookingRepository bookings;
    @MockitoBean
    PaymentClient paymentClient;
    @MockitoBean
    AdminNotifier adminNotifier;

    private void booking(BookingStatus status, Instant freeCancelUntil) {
        when(bookings.findById("b-1")).thenReturn(Optional.of(Booking.builder()
                .id("b-1").bookingCode("BK-1").customerId("customer-1").sitterId("sitter-1")
                .status(status).freeCancelUntil(freeCancelUntil)
                .serviceStartAt(Instant.now().plusSeconds(3 * 86400))
                .build()));
        when(paymentClient.refundCancelledBooking(any(), any(), any())).thenReturn(
                ApiResponse.<RefundClientResponse>builder().result(new RefundClientResponse("r-1", 250_000L)).build());
    }

    private ResultActions cancelAs(String userId) throws Exception {
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject(userId).claim("scope", "CUSTOMER")
                .expirationTime(Date.from(Instant.now().plusSeconds(60)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        return mockMvc.perform(patch("/api/bookings/b-1/cancel")
                .header("Authorization", "Bearer " + token.serialize())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"reason\":\"Bận\",\"refundBankInfo\":\"NCB - 123 - A\"}"));
    }

    private void refundRequested(String type, String bankInfo) {
        verify(paymentClient).refundCancelledBooking(
                startsWith("Bearer "), eq("b-1"), eq(new BookingCancelledRequest(type, bankInfo)));
    }

    @Test
    void customerCancelSendsBankInfo() throws Exception {
        booking(BookingStatus.CONFIRMED, Instant.now().plusSeconds(3600));
        cancelAs("customer-1").andExpect(status().isOk()).andExpect(jsonPath("$.result.status").value("CANCELLED"));
        refundRequested("CUSTOMER_CANCEL_FREE", "NCB - 123 - A");
        verify(adminNotifier).send(any(), eq("BOOKING_CANCELLED_PAID"), any(), contains("250.000đ"), any(), any());
    }

    @Test
    void lateCustomerCancel() throws Exception {
        booking(BookingStatus.CONFIRMED, Instant.now().minusSeconds(3600));
        cancelAs("customer-1").andExpect(status().isOk());
        refundRequested("CUSTOMER_CANCEL_LATE", "NCB - 123 - A");
    }

    @Test
    void sitterCannotChooseWhereTheRefundGoes() throws Exception {
        booking(BookingStatus.CONFIRMED, Instant.now().plusSeconds(3600));
        cancelAs("sitter-1").andExpect(status().isOk());
        refundRequested("SITTER_CANCEL", null);
    }

    @Test
    void unpaidBookingNeedsNoRefund() throws Exception {
        booking(BookingStatus.AWAITING_PAYMENT, null);
        cancelAs("customer-1").andExpect(status().isOk());
        verifyNoInteractions(paymentClient, adminNotifier);
    }

    @Test
    void paymentServiceDownFailsTheCancellation() throws Exception {
        booking(BookingStatus.CONFIRMED, Instant.now().plusSeconds(3600));
        when(paymentClient.refundCancelledBooking(any(), any(), any())).thenThrow(mock(FeignException.class));
        cancelAs("customer-1").andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.code").value(5009));
        verifyNoInteractions(adminNotifier);
    }
}
