package com.example.notificationservice.messaging;

import com.example.notificationservice.service.AdminNotificationService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AdminNotificationListener {

    AdminNotificationService adminNotificationService;

    @RabbitListener(queues = RabbitConfig.ADMIN_QUEUE)
    void receive(AdminNotificationMessage message) {
        adminNotificationService.save(message);
    }
}
