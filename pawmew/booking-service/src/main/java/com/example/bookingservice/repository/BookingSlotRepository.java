package com.example.bookingservice.repository;

import com.example.bookingservice.model.bookingSlot.BookingSlot;
import com.example.bookingservice.model.bookingSlot.BookingSlotId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingSlotRepository extends JpaRepository<BookingSlot, BookingSlotId> {
    BookingSlot findByBookingId(String bookingId);
}
