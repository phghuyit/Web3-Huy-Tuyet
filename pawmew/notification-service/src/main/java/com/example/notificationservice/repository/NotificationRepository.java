package com.example.notificationservice.repository;


import com.example.notificationservice.model.Notifications;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notifications,String> {
    boolean existsByDedupeKey(String dedupeKey);

}
