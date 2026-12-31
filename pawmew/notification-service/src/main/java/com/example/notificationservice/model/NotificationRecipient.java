package com.example.notificationservice.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "notification_recipients")
@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
public class NotificationRecipient {

    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @Column(name = "notification_id", nullable = false, length = 36)
    String notificationId;

    @Column(name = "recipient_user_id", nullable = false, length = 36)
    String recipientUserId;

    @Column(name = "is_read", nullable = false)
    Boolean isRead = false;

    @Column(name = "read_at")
    Instant readAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    Instant createdAt;

    @Column(name = "deleted_at")
    Instant deletedAt;
}
