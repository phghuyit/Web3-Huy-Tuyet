package com.example.notificationservice.dto.response;

import java.time.Instant;

public record AdminNotificationResponse(
        String id,
        String type,
        String title,
        String content,
        String referenceType,
        String referenceId,
        Instant createdAt,
        boolean isRead
) {
}
