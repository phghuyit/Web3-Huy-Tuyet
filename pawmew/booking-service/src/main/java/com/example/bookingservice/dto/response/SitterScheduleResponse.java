package com.example.bookingservice.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterScheduleResponse {

    String id;
    String sitterId;
    LocalDate workDate;
    Integer boardingCapacity;
    Integer boardingBooked;
    Integer visitCapacity;
    Integer visitBooked;
    Boolean isAvailable;
    Instant createdAt;
    Instant updatedAt;
}
