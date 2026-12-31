package com.example.identitypetservice.notification;

import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.Map;

// Gửi việc cần xử lý vào hộp thư chung của quản trị viên, notification-service nhận và lưu lại
@Slf4j
@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AdminNotifier {

    RabbitTemplate rabbitTemplate;

    // dedupeKey: cùng một sự kiện thì phải cùng key để admin không nhận trùng
    public void send(String dedupeKey, String type, String title, String content, String referenceType, String referenceId) {
        Map<String, String> message = Map.of(
                "dedupeKey", dedupeKey,
                "type", type,
                "title", title,
                "content", content,
                "referenceType", referenceType,
                "referenceId", referenceId);
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            publish(message);
            return;
        }
        // Chờ lưu xong mới báo, tránh báo việc đã bị hủy giữa chừng
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                publish(message);
            }
        });
    }

    // RabbitMQ tắt thì chỉ mất thông báo, không làm hỏng thao tác của khách
    private void publish(Map<String, String> message) {
        try {
            rabbitTemplate.convertAndSend(NotificationQueueConfig.ADMIN_QUEUE, message);
        } catch (AmqpException ex) {
            log.warn("Could not notify admins about {}: {}", message.get("dedupeKey"), ex.getMessage());
        }
    }
}
