package com.example.bookingservice.dto.request.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateReviewCustomerRequest(
        @NotNull
        @Min(value = 1, message = "Vui lòng đánh giá thấp nhất 1 sao")
        @Max(value = 5, message = "Vui lòng đánh giá cao nhất 5 sao")
        Integer rating,
        String comment
) {
}
