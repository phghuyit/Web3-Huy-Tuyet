package com.example.notificationservice.dto.response.recipient;

import com.example.notificationservice.dto.response.notification.NotificationResponse;
import com.example.notificationservice.model.NotificationRecipient;

import java.time.Instant;

public record NotificationRecipientResponse(String id, NotificationResponse notification,
                                            Boolean isRead, Instant readAt, Instant createdAt) {
    public static NotificationRecipientResponse from(NotificationRecipient recipient) {
        return new NotificationRecipientResponse(recipient.getId(),
                NotificationResponse.from(recipient.getNotification()), recipient.getIsRead(),
                recipient.getReadAt(), recipient.getCreatedAt());
    }
}
