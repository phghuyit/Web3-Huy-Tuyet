package com.example.bookingservice.dto.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RefundClientResponse(String id, Long amount) {
}
