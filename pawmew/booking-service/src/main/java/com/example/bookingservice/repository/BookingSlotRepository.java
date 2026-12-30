package com.example.bookingservice.repository;

import com.example.bookingservice.model.bookingSlot.BookingSlot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingSlotRepository extends JpaRepository<BookingSlot, String> {
    List<BookingSlot> findByBookingId(String bookingId);
    void deleteByBookingId(String bookingId);
}
