package com.example.bookingservice.client;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Date;

// payment-service chỉ nhận báo hủy đơn từ booking-service, nên ký token nội bộ ngắn hạn thay vì chuyển tiếp token của khách
@Component
public class ServiceTokenProvider {

    private static final long LIFETIME_SECONDS = 60;

    private final String signerKey;

    public ServiceTokenProvider(@Value("${jwt.signer-key}") String signerKey) {
        this.signerKey = signerKey;
    }

    public String bearerToken() {
        Instant now = Instant.now();
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject("booking-service")
                .issueTime(Date.from(now))
                .expirationTime(Date.from(now.plusSeconds(LIFETIME_SECONDS)))
                .claim("scope", "BOOKING_SERVICE")
                .build());
        try {
            token.sign(new MACSigner(signerKey.getBytes()));
        } catch (JOSEException ex) {
            throw new IllegalStateException("Failed to sign service token", ex);
        }
        return "Bearer " + token.serialize();
    }
}
