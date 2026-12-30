package com.example.bookingservice.dto.response;

import com.example.bookingservice.enums.CareActivityType;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class JobCareLogResponse {

    String id;

    String bookingId;

    String sitterId;

    String petId;

    CareActivityType activityType;

    String description;

    List<String> mediaUrls;

    Instant loggedAt;
}
