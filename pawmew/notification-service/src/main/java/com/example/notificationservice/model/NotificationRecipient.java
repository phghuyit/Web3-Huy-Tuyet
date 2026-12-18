package com.example.notificationservice.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.time.Instant;

@Entity
@Table(
        name = "notification_recipients",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_notification_recipient",
                columnNames = {"notification_id", "recipient_user_id"}
        ),
        indexes = @Index(
                name = "idx_notification_recipient_inbox",
                columnList = "recipient_user_id, is_read, created_at DESC"
        ),
        check = @CheckConstraint(
                name = "chk_notification_recipient_read",
                constraint = "is_read = false OR read_at IS NOT NULL"
        )
)
@SQLDelete(sql = "UPDATE notification_recipients SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at is null")
@Getter
@Setter
@NoArgsConstructor
public class NotificationRecipient {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 36)
    private String id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "notification_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Notifications notification;

    @NotBlank
    @Size(max = 36)
    @Column(name = "recipient_user_id", nullable = false, length = 36)
    private String recipientUserId;

    @NotNull
    @Column(name = "is_read", nullable = false)
    @ColumnDefault("false")
    private Boolean isRead = false;

    @Column(name = "read_at", columnDefinition = "timestamp with time zone")
    private Instant readAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false, columnDefinition = "timestamp with time zone")
    private Instant createdAt;

    @Column(name = "deleted_at", columnDefinition = "timestamp with time zone")
    private Instant deletedAt;
}
