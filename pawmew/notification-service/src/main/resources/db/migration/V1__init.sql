CREATE TABLE notifications (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    dedupe_key     VARCHAR(150) NOT NULL UNIQUE,
    type           VARCHAR(40)  NOT NULL,
    title          VARCHAR(255) NOT NULL,
    content        TEXT         NOT NULL,
    reference_type VARCHAR(30)  NOT NULL,
    reference_id   UUID         NOT NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE notification_recipients (
    id                VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    notification_id   UUID        NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    recipient_user_id VARCHAR(36) NOT NULL,
    is_read           BOOLEAN     NOT NULL DEFAULT false,
    read_at           TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_notification_recipient UNIQUE (notification_id, recipient_user_id),
    CONSTRAINT chk_notification_recipient_read CHECK (is_read = false OR read_at IS NOT NULL)
);

CREATE INDEX idx_notification_recipient_inbox
    ON notification_recipients (recipient_user_id, is_read, created_at DESC);
