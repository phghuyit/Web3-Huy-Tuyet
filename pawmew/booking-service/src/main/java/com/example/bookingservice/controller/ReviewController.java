package com.example.bookingservice.controller;

import com.example.bookingservice.dto.request.review.ReviewCreationRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewCustomerRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewReplyRequest;
import com.example.bookingservice.dto.response.ReviewResponse;
import com.example.bookingservice.model.Review;
import com.example.bookingservice.service.ReviewService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/reviews")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewController {
    ReviewService reviewService;

    @PostMapping
    ReviewResponse createReview(@RequestBody @Valid ReviewCreationRequest request){
        return reviewService.createReviewRequest(request);
    }

    @GetMapping
    List <ReviewResponse> getAllReview(){
        return reviewService.getAllReview();
    }

    @GetMapping("/{reviewId}")
    ReviewResponse getReviewById(@PathVariable String reviewId){
        return reviewService.getReviewById(reviewId);
    }

    @PutMapping("/{reviewId}")
    ReviewResponse updateReviewByCustomer(@PathVariable String reviewId,@RequestBody @Valid UpdateReviewCustomerRequest request){
        return reviewService.updateReviewCustomer(reviewId,request);
    }

    @PutMapping("/{reviewId}/reply")
    ReviewResponse updateReviewBySitter(@PathVariable String reviewId,@RequestBody @Valid UpdateReviewReplyRequest request){
        return reviewService.updateReviewReply(reviewId,request);
    }

    @DeleteMapping("/{reviewId}")
    String deleteReview(@PathVariable String reviewId){
        reviewService.deleteReview(reviewId);
        return "Da xoa danh gia thanh cong!";
    }
}
