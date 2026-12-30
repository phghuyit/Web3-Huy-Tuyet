package com.example.bookingservice.service;

import com.example.bookingservice.dto.request.review.ReviewCreationRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewCustomerRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewReplyRequest;
import com.example.bookingservice.dto.response.ReviewResponse;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
import com.example.bookingservice.mapper.ReviewMapper;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.model.Review;
import com.example.bookingservice.repository.BookingRepository;
import com.example.bookingservice.repository.ReviewRepository;
import jakarta.transaction.Transactional;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewService {

    ReviewRepository reviewRepository;
    BookingRepository bookingRepository;
    ReviewMapper reviewMapper;

    @Transactional
    public ReviewResponse createReviewRequest(ReviewCreationRequest request) {
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new AppException(ErrorCode.REVIEW_EXISTED);
        }

        Review review = reviewMapper.toReview(request);
        review.setBooking(booking);
        review.setReviewerNameSnapshot(booking.getCustomerName());
        review.setSitterId(booking.getSitterId());
        reviewRepository.save(review);
        return reviewMapper.toReviewResponse(review);
    }

    public List<ReviewResponse> getAllReview(String sitterId) {
        List<Review> listReview = (sitterId != null && !sitterId.isBlank())
                ? reviewRepository.findAllBySitterIdAndIsHiddenFalseOrderByCreatedAtDesc(sitterId.trim())
                : reviewRepository.findAllByIsHiddenFalseOrderByCreatedAtDesc();
        return reviewMapper.toListReviewResponse(listReview);
    }

    public ReviewResponse getReviewById(String reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));
        return reviewMapper.toReviewResponse(review);
    }

    @Transactional
    public ReviewResponse updateReviewCustomer(String reviewId, UpdateReviewCustomerRequest request) {
        Review review = findReviewById(reviewId);
        review.setUserUpdatedAt(Instant.now());
        reviewMapper.updateReviewCustomer(review, request);
        reviewRepository.save(review);
        return reviewMapper.toReviewResponse(review);
    }

    @Transactional
    public ReviewResponse updateReviewReply(String reviewId, UpdateReviewReplyRequest request) {
        Review review = findReviewById(reviewId);
        Instant now = Instant.now();
        if (review.getSitterRepliedAt() == null) {
            review.setSitterRepliedAt(now);
        }
        review.setSitterUpdatedAt(now);
        reviewMapper.updateReviewSitterReply(review, request);
        reviewRepository.save(review);
        return reviewMapper.toReviewResponse(review);
    }

    @Transactional
    public void deleteReview(String reviewId) {
        reviewRepository.deleteById(reviewId);
    }

    private Review findReviewById(String id) {
        return reviewRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));
    }
}
