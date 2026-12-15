package com.example.notificationservice.service.recipient;

import com.example.notificationservice.dto.response.recipient.NotificationRecipientResponse;
import com.example.notificationservice.repository.NotificationRecipientRepository;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
@Validated
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NotificationRecipientService {
    NotificationRecipientRepository recipientRepository;


    //Lấy danh sách thông báo của người dùng, mới nhất trước và có phân trang
    public Page<NotificationRecipientResponse> getAll(
            @NotBlank @Size(max = 36) String userId, @Min(0) int page,
            @Min(1) @Max(100) int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        return recipientRepository.findAllByRecipientUserId(userId, pageable)
                .map(NotificationRecipientResponse::from);
    }

    //Đếm thông báo chưa đọc của người dùng
    public long countUnread(@NotBlank @Size(max = 36) String userId) {
        return recipientRepository.countByRecipientUserIdAndIsReadFalse(userId);
    }

    //Đánh dấu một thông báo đã đọc, chỉ cho phép đúng người nhận
    @Transactional
    public NotificationRecipientResponse markAsRead(
            @NotBlank @Size(max = 36) String userId, @NotBlank String recipientId) {
        recipientRepository.markAsRead(recipientId, userId, Instant.now());
        //Giữ nguyên thời gian đọc đầu tiên khi đánh dấu lại
        return recipientRepository.findByIdAndRecipientUserId(recipientId, userId)
                .map(NotificationRecipientResponse::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy thông báo của bạn"));
    }

    //Đánh dấu tất cả thông báo chưa đọc của người dùng thành đã đọc
    @Transactional
    public int markAllAsRead(@NotBlank @Size(max = 36) String userId) {
        return recipientRepository.markAllAsRead(userId, Instant.now());
    }
}
