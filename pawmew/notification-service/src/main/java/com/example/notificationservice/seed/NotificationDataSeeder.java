package com.example.notificationservice.seed;

import com.example.notificationservice.model.Notifications;
import com.example.notificationservice.repository.NotificationRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Component
@Profile("local")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NotificationDataSeeder implements CommandLineRunner {

    NotificationRepository notificationRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (notificationRepository.count() > 0) {
            log.info("[SEEDER] Dữ liệu notification-service đã tồn tại — bỏ qua bước seed.");
            return;
        }

        log.info("[SEEDER] Bắt đầu nạp dữ liệu mẫu cho notification-service...");

        List<Notifications> notifications = List.of(
                createNotification(
                        "seed:booking:PM-2026-0003:created",
                        "BOOKING_CREATED",
                        "Yêu cầu đặt lịch mới",
                        "Bạn có đơn đặt lịch PM-2026-0003 đang chờ xác nhận.",
                        "BOOKING",
                        "66666666-6666-6666-6666-666666666603"
                ),
                createNotification(
                        "seed:booking:PM-2026-0002:confirmed",
                        "BOOKING_CONFIRMED",
                        "Đơn đặt lịch đã xác nhận",
                        "Đơn đặt lịch PM-2026-0002 đã thanh toán và sẵn sàng thực hiện.",
                        "BOOKING",
                        "66666666-6666-6666-6666-666666666602"
                ),
                createNotification(
                        "seed:booking:PM-2026-0001:completed",
                        "BOOKING_COMPLETED",
                        "Đơn đặt lịch đã hoàn tất",
                        "Đơn đặt lịch PM-2026-0001 đã hoàn tất. Hãy gửi đánh giá cho bảo mẫu.",
                        "BOOKING",
                        "66666666-6666-6666-6666-666666666601"
                ),
                createNotification(
                        "seed:sitter:lan:kyc-approved",
                        "KYC_APPROVED",
                        "Hồ sơ bảo mẫu đã được duyệt",
                        "Chúc mừng! Hồ sơ KYC bảo mẫu của bạn đã được quản trị viên phê duyệt.",
                        "SITTER_PROFILE",
                        "77777777-7777-7777-7777-777777777701"
                )
        );

        notificationRepository.saveAllAndFlush(notifications);

        log.info("[SEEDER] Nạp dữ liệu mẫu thành công: {} notifications.", notifications.size());
    }

    private Notifications createNotification(
            String dedupeKey, String type, String title, String content,
            String referenceType, String referenceId) {
        Notifications n = new Notifications();
        n.setDedupeKey(dedupeKey);
        n.setNotificationType(type);
        n.setTitle(title);
        n.setContent(content);
        n.setReferenceType(referenceType);
        n.setReference_id(referenceId);
        return n;
    }
}
