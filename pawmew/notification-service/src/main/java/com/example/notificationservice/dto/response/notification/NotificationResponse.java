package com.example.notificationservice.dto.response.notification;

import com.example.notificationservice.model.Notifications;

import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(UUID id, String type, String title, String content,
                                   String referenceType, UUID referenceId, Instant createdAt) {
    public static NotificationResponse from(Notifications notification) {
        return new NotificationResponse(notification.getId(), notification.getType(),
                notification.getTitle(), notification.getContent(), notification.getReferenceType(),
                notification.getReferenceId(), notification.getCreatedAt());
    }
}
