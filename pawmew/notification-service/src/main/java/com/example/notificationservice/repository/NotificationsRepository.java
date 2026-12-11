package com.example.notificationservice.repository;

import com.example.notificationservice.model.Notifications;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;
import java.util.Optional;

public interface NotificationsRepository extends JpaRepository<Notifications, UUID> {
    Optional<Notifications> findByDedupeKey(String dedupeKey);
}
