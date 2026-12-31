package com.example.notificationservice.repository;

import com.example.notificationservice.dto.response.AdminNotificationResponse;
import com.example.notificationservice.model.NotificationRecipient;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, String> {

    // Chưa có dòng của admin này nghĩa là chưa đọc
    @Query("""
            select new com.example.notificationservice.dto.response.AdminNotificationResponse(
                n.id, n.NotificationType, n.title, n.content, n.referenceType, n.reference_id, n.createdAt,
                coalesce(r.isRead, false))
            from Notifications n
            left join NotificationRecipient r on r.notificationId = n.id and r.recipientUserId = :adminId
            where n.audience = 'ADMIN' and r.deletedAt is null
            order by n.createdAt desc
            """)
    List<AdminNotificationResponse> findAdminInbox(@Param("adminId") String adminId, Limit limit);

    @Query("""
            select count(n) from Notifications n
            left join NotificationRecipient r on r.notificationId = n.id and r.recipientUserId = :adminId
            where n.audience = 'ADMIN' and r.deletedAt is null and coalesce(r.isRead, false) = false
            """)
    long countAdminUnread(@Param("adminId") String adminId);

    // notificationId = null: đánh dấu tất cả. Bấm lại nhiều lần vẫn giữ thời điểm đọc đầu tiên.
    @Modifying
    @Query(nativeQuery = true, value = """
            INSERT INTO notification_recipients (notification_id, recipient_user_id, is_read, read_at)
            SELECT n.id, :adminId, true, now() FROM notifications n
            WHERE n.audience = 'ADMIN' AND (CAST(:notificationId AS varchar) IS NULL OR n.id = :notificationId)
            ON CONFLICT (notification_id, recipient_user_id)
            DO UPDATE SET is_read = true, read_at = COALESCE(notification_recipients.read_at, now())
            """)
    int markAdminRead(@Param("adminId") String adminId, @Param("notificationId") String notificationId);
}
