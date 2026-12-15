ALTER TABLE notification_recipients
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
