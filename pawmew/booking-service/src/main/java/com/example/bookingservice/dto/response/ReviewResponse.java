package com.example.bookingservice.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ReviewResponse {

    String id;
    String bookingId;
    String reviewerId;
    String reviewerNameSnapshot;
    String sitterId;
    Integer rating;
    String comment;
    String sitterReply;
    Instant sitterRepliedAt;
    Instant userUpdatedAt;
    Instant sitterUpdatedAt;
    Boolean isHidden;
    Instant createdAt;
    Instant updatedAt;
}
