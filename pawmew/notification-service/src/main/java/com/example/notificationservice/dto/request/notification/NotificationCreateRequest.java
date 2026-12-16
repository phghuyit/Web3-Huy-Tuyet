package com.example.notificationservice.dto.request.notification;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
public class NotificationCreateRequest {
    @NotBlank
    @Size(max = 150)
    private String dedupeKey;

    @NotBlank
    @Size(max = 40)
    private String type;

    @NotBlank
    @Size(max = 255)
    private String title;

    @NotBlank
    private String content;

    @NotBlank
    @Size(max = 30)
    private String referenceType;

    @NotBlank
    @Size(max = 36)
    private String referenceId;

    @NotEmpty
    private Set<@NotBlank @Size(max = 36) String> recipientUserIds;
}
