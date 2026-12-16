-- Keep existing IDs and recipient links while changing their storage to strings.
ALTER TABLE notification_recipients
    DROP CONSTRAINT notification_recipients_notification_id_fkey;

ALTER TABLE notifications
    ALTER COLUMN id DROP DEFAULT,
    ALTER COLUMN id TYPE VARCHAR(36) USING id::text,
    ALTER COLUMN reference_id TYPE VARCHAR(36) USING reference_id::text;

ALTER TABLE notifications
    ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

ALTER TABLE notification_recipients
    ALTER COLUMN notification_id TYPE VARCHAR(36) USING notification_id::text;

ALTER TABLE notification_recipients
    ADD CONSTRAINT notification_recipients_notification_id_fkey
        FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE;
