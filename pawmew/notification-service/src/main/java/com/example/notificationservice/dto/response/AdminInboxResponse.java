package com.example.notificationservice.dto.response;

import java.util.List;

public record AdminInboxResponse(long unreadCount, List<AdminNotificationResponse> items) {
}
