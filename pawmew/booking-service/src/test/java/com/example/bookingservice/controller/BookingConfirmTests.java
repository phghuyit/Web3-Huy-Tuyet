package com.example.bookingservice.controller;

import com.example.bookingservice.enums.BookingStatus;
import com.example.bookingservice.enums.CancelBy;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.repository.BookingRepository;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.Instant;
import java.util.Date;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.seed.enabled=false")
@AutoConfigureMockMvc
class BookingConfirmTests {

    @Autowired
    MockMvc mockMvc;
    @Value("${jwt.signer-key}")
    String signerKey;
    @MockitoBean
    BookingRepository bookings;

    private Booking bookingWith(BookingStatus status) {
        Booking booking = Booking.builder()
                .id("b-1").customerId("customer-1").status(status)
                .serviceStartAt(Instant.now().plusSeconds(3 * 86400))
                .build();
        when(bookings.findById("b-1")).thenReturn(Optional.of(booking));
        return booking;
    }

    private ResultActions confirmAs(String scope) throws Exception {
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject("customer-1")
                .claim("scope", scope)
                .expirationTime(Date.from(Instant.now().plusSeconds(60)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        return mockMvc.perform(post("/api/bookings/b-1/confirm").header("Authorization", "Bearer " + token.serialize()));
    }

    @Test
    void customersAndAdminsCannotConfirm() throws Exception {
        Booking booking = bookingWith(BookingStatus.AWAITING_PAYMENT);
        confirmAs("CUSTOMER").andExpect(status().isForbidden());
        confirmAs("ADMIN").andExpect(status().isForbidden());
        assertThat(booking.getStatus()).isEqualTo(BookingStatus.AWAITING_PAYMENT);
    }

    @Test
    void paymentServiceConfirmsAndMayRepeat() throws Exception {
        Booking booking = bookingWith(BookingStatus.AWAITING_PAYMENT);
        confirmAs("PAYMENT_SERVICE").andExpect(status().isOk());
        assertThat(booking.getStatus()).isEqualTo(BookingStatus.CONFIRMED);
        assertThat(booking.getConfirmedAt()).isNotNull();
        confirmAs("PAYMENT_SERVICE").andExpect(status().isOk());
    }

    @Test
    void cancelledBookingReturnsConflict() throws Exception {
        bookingWith(BookingStatus.CANCELLED).setCancelledBy(CancelBy.CUSTOMER);
        confirmAs("PAYMENT_SERVICE").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(5002));
    }
}
