-- 'ADMIN': thông báo chung cho mọi quản trị viên; ai đã đọc thì lưu ở notification_recipients.
-- NULL: thông báo gửi riêng cho từng người trong notification_recipients.
ALTER TABLE notifications
    ADD COLUMN audience VARCHAR(20);

CREATE INDEX idx_notifications_audience
    ON notifications (audience, created_at DESC)
    WHERE audience IS NOT NULL;
