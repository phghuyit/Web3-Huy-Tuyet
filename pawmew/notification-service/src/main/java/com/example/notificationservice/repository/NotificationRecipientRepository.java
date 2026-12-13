package com.example.notificationservice.repository;

import com.example.notificationservice.model.NotificationRecipient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, String> {
    @EntityGraph(attributePaths = "notification")
    Page<NotificationRecipient> findAllByRecipientUserId(String recipientUserId, Pageable pageable);

    long countByRecipientUserIdAndIsReadFalse(String recipientUserId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update NotificationRecipient r set r.isRead = true, r.readAt = :readAt "
            + "where r.id = :id and r.recipientUserId = :userId and r.isRead = false")
    int markAsRead(@Param("id") String id, @Param("userId") String userId,
                   @Param("readAt") Instant readAt);

    @EntityGraph(attributePaths = "notification")
    Optional<NotificationRecipient> findByIdAndRecipientUserId(String id, String recipientUserId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update NotificationRecipient r set r.isRead = true, r.readAt = :readAt "
            + "where r.recipientUserId = :userId and r.isRead = false")
    int markAllAsRead(@Param("userId") String userId, @Param("readAt") Instant readAt);
}
