package com.example.paymentservice.dto.request;

import com.example.paymentservice.enums.RefundMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RefundCompleteRequest(
        @NotBlank @Size(max = 100) String transferRef,
        RefundMethod method
) {
}
