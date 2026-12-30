package com.example.bookingservice.controller;

import com.example.bookingservice.dto.request.review.ReviewCreationRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewCustomerRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewReplyRequest;
import com.example.bookingservice.dto.response.ReviewResponse;
import com.example.bookingservice.service.ReviewService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewController {

    ReviewService reviewService;

    @PostMapping
    public ReviewResponse createReview(@RequestBody @Valid ReviewCreationRequest request) {
        return reviewService.createReviewRequest(request);
    }

    @GetMapping
    public List<ReviewResponse> getAllReview(@RequestParam(required = false) String sitterId) {
        return reviewService.getAllReview(sitterId);
    }

    @GetMapping("/{reviewId}")
    public ReviewResponse getReviewById(@PathVariable String reviewId) {
        return reviewService.getReviewById(reviewId);
    }

    @PutMapping("/{reviewId}")
    public ReviewResponse updateReviewByCustomer(
            @PathVariable String reviewId,
            @RequestBody @Valid UpdateReviewCustomerRequest request
    ) {
        return reviewService.updateReviewCustomer(reviewId, request);
    }

    @PutMapping("/{reviewId}/reply")
    public ReviewResponse updateReviewBySitter(
            @PathVariable String reviewId,
            @RequestBody @Valid UpdateReviewReplyRequest request
    ) {
        return reviewService.updateReviewReply(reviewId, request);
    }

    @DeleteMapping("/{reviewId}")
    public String deleteReview(@PathVariable String reviewId) {
        reviewService.deleteReview(reviewId);
        return "Đã xóa đánh giá thành công!";
    }
}
