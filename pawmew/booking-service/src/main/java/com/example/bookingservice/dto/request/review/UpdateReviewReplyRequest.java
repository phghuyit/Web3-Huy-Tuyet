package com.example.bookingservice.dto.request.review;

import jakarta.validation.constraints.NotBlank;

public record UpdateReviewReplyRequest(
        @NotBlank String sitterReply
) {
}
