package com.example.notificationservice.service;

import com.example.notificationservice.dto.request.notification.NotificationCreateRequest;
import com.example.notificationservice.repository.NotificationRecipientRepository;
import com.example.notificationservice.repository.NotificationsRepository;
import com.example.notificationservice.service.notification.NotificationService;
import com.example.notificationservice.service.recipient.NotificationRecipientService;
import jakarta.persistence.EntityManagerFactory;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.beanvalidation.MethodValidationPostProcessor;
import org.springframework.web.server.ResponseStatusException;

import javax.sql.DataSource;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringJUnitConfig(NotificationServiceTests.TestConfig.class)
@Transactional
class NotificationServiceTests {
    @Autowired NotificationService notifications;
    @Autowired NotificationRecipientService inbox;
    @Autowired NotificationsRepository notificationRepository;
    @Autowired NotificationRecipientRepository recipientRepository;

    @Test
    void createsOneNotificationWithSeparateRecipientsAndDeduplicatesRepeatedEvent() {
        var request = request(Set.of("huy", "tuyet"));
        var first = notifications.create(request);
        assertEquals(first.id(), notifications.create(request).id());
        assertEquals(1, notificationRepository.count());
        assertEquals(2, recipientRepository.count());
        assertEquals(1, inbox.countUnread("huy"));
        assertEquals(1, inbox.countUnread("tuyet"));
        assertNotNull(first.createdAt());
        assertEquals(36, first.id().length());
        assertEquals(request.getReferenceId(), first.referenceId());
        assertEquals(first.id(), notificationRepository.findById(first.id()).orElseThrow().getId());
        assertEquals(first.id(), inbox.getAll("huy", 0, 10).getContent().getFirst()
                .notification().id());
    }

    @Test
    void inboxIsPaginatedAndDoesNotExposeOtherUsersNotifications() {
        notifications.create(request(Set.of("huy")));
        notifications.create(request(Set.of("huy")));
        notifications.create(request(Set.of("tuyet")));
        var firstPage = inbox.getAll("huy", 0, 1);
        assertEquals(2, firstPage.getTotalElements());
        assertEquals(1, firstPage.getContent().size());
        assertEquals(1, inbox.getAll("huy", 1, 1).getContent().size());
        assertTrue(inbox.getAll("unknown", 0, 10).isEmpty());
        assertEquals(0, inbox.countUnread("unknown"));
    }

    @Test
    void markingReadChecksOwnershipAndPreservesFirstReadTime() {
        notifications.create(request(Set.of("huy", "tuyet")));
        var recipientId = inbox.getAll("huy", 0, 10).getContent().getFirst().id();
        var error = assertThrows(ResponseStatusException.class,
                () -> inbox.markAsRead("tuyet", recipientId));
        assertEquals(404, error.getStatusCode().value());
        assertEquals(1, inbox.countUnread("huy"));
        var first = inbox.markAsRead("huy", recipientId);
        assertTrue(first.isRead());
        assertNotNull(first.readAt());
        assertEquals(first.readAt(), inbox.markAsRead("huy", recipientId).readAt());
        assertEquals(0, inbox.countUnread("huy"));
        assertEquals(1, inbox.countUnread("tuyet"));
    }

    @Test
    void markingAllReadOnlyUpdatesCurrentUsersUnreadRows() {
        notifications.create(request(Set.of("huy", "tuyet")));
        notifications.create(request(Set.of("huy")));
        assertEquals(2, inbox.markAllAsRead("huy"));
        assertEquals(0, inbox.markAllAsRead("huy"));
        assertEquals(0, inbox.countUnread("huy"));
        assertEquals(1, inbox.countUnread("tuyet"));
        assertTrue(inbox.getAll("huy", 0, 10).stream()
                .allMatch(item -> item.isRead() && item.readAt() != null));
    }

    @Test
    void rejectsInvalidRequestsBeforeWritingData() {
        assertThrows(ConstraintViolationException.class,
                () -> notifications.create(request(Set.of())));
        assertThrows(ConstraintViolationException.class, () -> inbox.getAll("huy", -1, 10));
        assertThrows(ConstraintViolationException.class, () -> inbox.getAll("huy", 0, 101));
        assertEquals(0, notificationRepository.count());
    }

    @Test
    void rejectsBlankOrOverlongReferenceIds() {
        var request = request(Set.of("huy"));
        request.setReferenceId(" ");
        assertThrows(ConstraintViolationException.class, () -> notifications.create(request));
        request.setReferenceId("x".repeat(37));
        assertThrows(ConstraintViolationException.class, () -> notifications.create(request));
        assertEquals(0, notificationRepository.count());
    }

    private NotificationCreateRequest request(Set<String> recipients) {
        var request = new NotificationCreateRequest();
        request.setDedupeKey(UUID.randomUUID().toString());
        request.setType("BOOKING");
        request.setTitle("Đặt lịch thành công");
        request.setContent("Đơn đặt lịch của bạn đã được xác nhận.");
        request.setReferenceType("BOOKING");
        request.setReferenceId("booking-" + UUID.randomUUID().toString().substring(0, 28));
        request.setRecipientUserIds(recipients);
        return request;
    }

    @Configuration
    @EnableTransactionManagement
    @EnableJpaRepositories(basePackages = "com.example.notificationservice.repository")
    @Import({NotificationService.class, NotificationRecipientService.class})
    static class TestConfig {
        @Bean
        DataSource dataSource() {
            var source = new DriverManagerDataSource();
            source.setDriverClassName("org.h2.Driver");
            source.setUrl("jdbc:h2:mem:notification_services;MODE=PostgreSQL;DB_CLOSE_DELAY=-1");
            return source;
        }

        @Bean
        LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource dataSource) {
            var factory = new LocalContainerEntityManagerFactoryBean();
            factory.setDataSource(dataSource);
            factory.setPackagesToScan("com.example.notificationservice.model");
            factory.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
            factory.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create-drop"));
            return factory;
        }

        @Bean
        PlatformTransactionManager transactionManager(EntityManagerFactory factory) {
            return new JpaTransactionManager(factory);
        }

        @Bean
        static MethodValidationPostProcessor methodValidationPostProcessor() {
            return new MethodValidationPostProcessor();
        }
    }
}
