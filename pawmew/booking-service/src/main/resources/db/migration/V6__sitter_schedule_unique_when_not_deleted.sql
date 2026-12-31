-- Lịch bị xóa chỉ được đánh dấu deleted_at nên vẫn chiếm chỗ, khiến bảo mẫu không mở lại được ngày đã xóa.
ALTER TABLE sitter_schedules
    DROP CONSTRAINT uq_sitter_schedules_day;

CREATE UNIQUE INDEX uq_sitter_schedules_day
    ON sitter_schedules (sitter_id, work_date)
    WHERE deleted_at IS NULL;
