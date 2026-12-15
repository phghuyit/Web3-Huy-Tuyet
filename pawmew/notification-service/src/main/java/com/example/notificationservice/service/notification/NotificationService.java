package com.example.notificationservice.service.notification;

import com.example.notificationservice.dto.request.notification.NotificationCreateRequest;
import com.example.notificationservice.dto.response.notification.NotificationResponse;
import com.example.notificationservice.model.NotificationRecipient;
import com.example.notificationservice.model.Notifications;
import com.example.notificationservice.repository.NotificationRecipientRepository;
import com.example.notificationservice.repository.NotificationsRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import java.util.ArrayList;

@Service
@Validated
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NotificationService {
    NotificationsRepository notificationsRepository;
    NotificationRecipientRepository recipientRepository;


    @Transactional
    public NotificationResponse create(@NotNull @Valid NotificationCreateRequest request) {
        //Kiểm tra sự kiện đã xử lý để không tạo thông báo trùng
        var existing = notificationsRepository.findByDedupeKey(request.getDedupeKey());
        if (existing.isPresent()) {
            return NotificationResponse.from(existing.get());
        }

        Notifications notification = new Notifications();
        notification.setDedupeKey(request.getDedupeKey());
        notification.setType(request.getType());
        notification.setTitle(request.getTitle());
        notification.setContent(request.getContent());
        notification.setReferenceType(request.getReferenceType());
        notification.setReferenceId(request.getReferenceId());
        notification = notificationsRepository.saveAndFlush(notification);

        //Tạo hộp thư riêng cho từng người nhận, mặc định chưa đọc
        var recipients = new ArrayList<NotificationRecipient>();
        for (String userId : request.getRecipientUserIds()) {
            NotificationRecipient recipient = new NotificationRecipient();
            recipient.setNotification(notification);
            recipient.setRecipientUserId(userId);
            recipients.add(recipient);
        }
        recipientRepository.saveAllAndFlush(recipients);
        return NotificationResponse.from(notification);
    }
}
