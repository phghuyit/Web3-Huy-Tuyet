package com.example.notificationservice.dto.response.notification;

import com.example.notificationservice.model.Notifications;

import java.time.Instant;

public record NotificationResponse(String id, String type, String title, String content,
                                   String referenceType, String referenceId, Instant createdAt) {
    public static NotificationResponse from(Notifications notification) {
        return new NotificationResponse(notification.getId(), notification.getType(),
                notification.getTitle(), notification.getContent(), notification.getReferenceType(),
                notification.getReferenceId(), notification.getCreatedAt());
    }
}
