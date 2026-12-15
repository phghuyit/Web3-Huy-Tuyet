package com.example.bookingservice.controller;


import com.example.bookingservice.dto.request.booking.BookingCreationRequest;
import com.example.bookingservice.dto.response.BookingResponse;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.repository.BookingRepository;
import com.example.bookingservice.service.BookingService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingController {
    BookingService bookingService;

    @GetMapping("/booking/{bookingId}")
    public BookingResponse getBookingById(@PathVariable String bookingId){
        return bookingService.getBookingById(bookingId);
    }
    @PostMapping("/create")
    public BookingResponse createBooking(@RequestBody BookingCreationRequest request){
        return bookingService.createBooking(request);
    }


}
