package com.example.notificationservice.service;

import com.example.notificationservice.dto.response.AdminInboxResponse;
import com.example.notificationservice.exception.AppException;
import com.example.notificationservice.exception.ErrorCode;
import com.example.notificationservice.messaging.AdminNotificationMessage;
import com.example.notificationservice.model.Notifications;
import com.example.notificationservice.repository.NotificationRecipientRepository;
import com.example.notificationservice.repository.NotificationRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AdminNotificationService {

    static final int INBOX_SIZE = 50;

    NotificationRepository notificationRepository;
    NotificationRecipientRepository recipientRepository;

    // RabbitMQ có thể giao lại một tin nhiều lần, dedupeKey giúp chỉ lưu một lần
    @Transactional
    public void save(AdminNotificationMessage message) {
        if (notificationRepository.existsByDedupeKey(message.dedupeKey())) {
            return;
        }
        Notifications notification = new Notifications();
        notification.setAudience(Notifications.AUDIENCE_ADMIN);
        notification.setDedupeKey(message.dedupeKey());
        notification.setNotificationType(message.type());
        notification.setTitle(message.title());
        notification.setContent(message.content());
        notification.setReferenceType(message.referenceType());
        notification.setReference_id(message.referenceId());
        notificationRepository.save(notification);
    }

    public AdminInboxResponse getInbox(String adminId) {
        return new AdminInboxResponse(
                recipientRepository.countAdminUnread(adminId),
                recipientRepository.findAdminInbox(adminId, Limit.of(INBOX_SIZE)));
    }

    @Transactional
    public void markRead(String adminId, String notificationId) {
        if (recipientRepository.markAdminRead(adminId, notificationId) == 0) {
            throw new AppException(ErrorCode.NOTIFICATION_NOT_FOUND);
        }
    }

    @Transactional
    public void markAllRead(String adminId) {
        recipientRepository.markAdminRead(adminId, null);
    }
}
