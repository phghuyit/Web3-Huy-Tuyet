package com.example.notificationservice.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.validator.constraints.br.CPF;

import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notifications {
    public static final String AUDIENCE_ADMIN = "ADMIN";

    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "dedupeKey",unique = true,nullable = false,length = 150)
    private String dedupeKey;

    @Column(name = "type",nullable = false,length = 40)
    private String NotificationType;

    @Column(name = "title",nullable = false,length = 255)
    private String title;

    @Column(name = "content",nullable = false,length = 255)
    private String content;

    @Column(name = "referenceType",nullable = false,length = 30)
    private String referenceType;

    @Column(name = "referenceId",nullable = false,length = 36)
    private String reference_id;

    // "ADMIN": gửi chung cho mọi quản trị viên; null: gửi riêng từng người
    @Column(name = "audience", length = 20)
    private String audience;

    @CreationTimestamp
    @Column(name = "createdAt",nullable = false,updatable = false)
    private Instant createdAt;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDedupeKey() {
        return dedupeKey;
    }

    public void setDedupeKey(String dedupeKey) {
        this.dedupeKey = dedupeKey;
    }

    public String getNotificationType() {
        return NotificationType;
    }

    public void setNotificationType(String notificationType) {
        NotificationType = notificationType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getReferenceType() {
        return referenceType;
    }

    public void setReferenceType(String referenceType) {
        this.referenceType = referenceType;
    }

    public String getReference_id() {
        return reference_id;
    }

    public void setReference_id(String reference_id) {
        this.reference_id = reference_id;
    }

    public String getAudience() {
        return audience;
    }

    public void setAudience(String audience) {
        this.audience = audience;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
