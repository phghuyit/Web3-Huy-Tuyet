package com.example.bookingservice.repository;

import com.example.bookingservice.model.bookingSlot.BookingSlot;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingSlotRepository extends JpaRepository<BookingSlot, String> {
    BookingSlot findByBookingId(String bookingId);
    void deleteByBookingId(String bookingId);
}
