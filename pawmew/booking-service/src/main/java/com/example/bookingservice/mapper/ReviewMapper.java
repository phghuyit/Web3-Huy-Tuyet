package com.example.bookingservice.mapper;

import com.example.bookingservice.dto.request.review.ReviewCreationRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewCustomerRequest;
import com.example.bookingservice.dto.request.review.UpdateReviewReplyRequest;
import com.example.bookingservice.dto.response.ReviewResponse;
import com.example.bookingservice.model.Review;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ReviewMapper {
    Review toReview(ReviewCreationRequest request);
    @Mapping(source = "booking.id", target = "bookingId")
    ReviewResponse toReviewResponse(Review review);
    List<ReviewResponse> toListReviewResponse(List<Review> listReview);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateReviewCustomer(@MappingTarget Review review, UpdateReviewCustomerRequest request);
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateReviewSitterReply(@MappingTarget Review review, UpdateReviewReplyRequest request);
}
