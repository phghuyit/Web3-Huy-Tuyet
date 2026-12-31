package com.example.identitypetservice.notification;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class NotificationQueueConfig {

    // Khớp RabbitConfig của notification-service. Khai báo ở cả bên gửi để tin không mất khi service kia chưa từng chạy.
    static final String ADMIN_QUEUE = "pawmew.notification.admin";

    @Bean
    Queue adminNotificationQueue() {
        return new Queue(ADMIN_QUEUE, true);
    }

    @Bean
    MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}
