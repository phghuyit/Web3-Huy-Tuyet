package com.example.bookingservice.controller;


import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    @GetMapping("/hihi")
    public String hihi() {
        return "Booking service OK";
    }
}
