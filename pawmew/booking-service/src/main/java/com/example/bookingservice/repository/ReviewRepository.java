package com.example.bookingservice.repository;

import com.example.bookingservice.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, String> {
    boolean existsByBookingId(String bookingId);

    List<Review> findAllByIsHiddenFalseOrderByCreatedAtDesc();

    List<Review> findAllBySitterIdAndIsHiddenFalseOrderByCreatedAtDesc(String sitterId);
}
