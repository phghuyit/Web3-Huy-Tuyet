package com.example.notificationservice.messaging;

// Nội dung các service khác gửi vào hàng đợi; tên trường phải khớp AdminNotifier bên gửi
public record AdminNotificationMessage(
        String dedupeKey,
        String type,
        String title,
        String content,
        String referenceType,
        String referenceId
) {
}
