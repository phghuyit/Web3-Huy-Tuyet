package com.example.notificationservice.controller;

import com.example.notificationservice.dto.request.NotificationCreationRequest;
import com.example.notificationservice.dto.request.NotificationUpdateRequest;
import com.example.notificationservice.model.Notifications;
import com.example.notificationservice.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notification")
public class NotificationController {
    @Autowired
    private NotificationService notificationService;

    @PostMapping("/create")
    Notifications createNotification(@RequestBody NotificationCreationRequest request){
         return notificationService.createNotification(request);
    }

    @GetMapping("/getNotifications")
    List<Notifications> getNotifications(){
       return notificationService.getNotifications();
    }

    @GetMapping("/getNotification/{notificationId}")
    Notifications getNotification(@PathVariable("notificationId") String notificationId){
        return notificationService.getNotification(notificationId);
    }

    @PutMapping("/updateNotification/{notificationId}")
    Notifications updateNotification(@PathVariable String notificationId, @RequestBody NotificationUpdateRequest request){
        return notificationService.updateNotification(notificationId,request);
    }

    @DeleteMapping("/deleteNotification/{notificationId}")
    String deleteNotification(@PathVariable String notificationId){
        notificationService.deleteNotification(notificationId);
        return "Notification has been deleted";
    }
}
