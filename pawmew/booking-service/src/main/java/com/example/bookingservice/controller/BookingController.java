package com.example.bookingservice.controller;


import com.example.bookingservice.dto.request.booking.BookingCreationRequest;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.repository.BookingRepository;
import com.example.bookingservice.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookingService;

    @PostMapping("/create")
    public Booking createBooking(@RequestBody BookingCreationRequest request){
        return bookingService.createBooking(request);
    }


}
