package com.example.notificationservice.service;

import com.example.notificationservice.dto.request.NotificationCreationRequest;
import com.example.notificationservice.dto.request.NotificationUpdateRequest;
import com.example.notificationservice.exception.AppException;
import com.example.notificationservice.exception.ErrorCode;
import com.example.notificationservice.model.Notifications;
import com.example.notificationservice.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {
    @Autowired
    private NotificationRepository notificationRepository;

    public Notifications createNotification(NotificationCreationRequest request){
        Notifications notifications = new Notifications();

        notifications.setContent(request.getContent());
        notifications.setTitle(request.getTitle());
        notifications.setDedupeKey(request.getDedupeKey());
        notifications.setNotificationType(request.getNotificationType());
        notifications.setReference_id(request.getReference_id());
        notifications.setReferenceType(request.getReferenceType());

       return notificationRepository.save(notifications);

    }

    public List<Notifications> getNotifications(){
        return notificationRepository.findAll();
    }

    public Notifications getNotification(String id){
        return notificationRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.NOTIFICATION_NOT_FOUND));
    }

    public Notifications updateNotification(String notificationId, NotificationUpdateRequest request){
        Notifications notifications = getNotification(notificationId);

        notifications.setContent(request.getContent());
        notifications.setTitle(request.getTitle());


        return notificationRepository.save(notifications);

    }

    public void deleteNotification(String notificationId){
        notificationRepository.deleteById(notificationId);
    }
}
