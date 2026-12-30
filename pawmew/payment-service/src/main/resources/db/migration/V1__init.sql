CREATE TABLE payment_transactions (
    id                      VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid()::text,
    booking_id              VARCHAR(36)  NOT NULL,
    booking_code            VARCHAR(32)  NOT NULL,
    payer_id                VARCHAR(36)  NOT NULL,
    sitter_id               VARCHAR(36)  NOT NULL,
    amount                  BIGINT       NOT NULL,
    payment_method          VARCHAR(30)  NOT NULL DEFAULT 'VNPAY',
    vnp_txn_ref             VARCHAR(100) NOT NULL UNIQUE,
    vnp_transaction_no      VARCHAR(100) UNIQUE,
    vnp_response_code       VARCHAR(10),
    vnp_bank_code           VARCHAR(20),
    raw_ipn                 TEXT,
    status                  VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    link_expires_at         TIMESTAMPTZ  NOT NULL,
    paid_at                 TIMESTAMPTZ,
    settlement_type         VARCHAR(30),
    refund_amount           BIGINT       NOT NULL DEFAULT 0,
    platform_fee            BIGINT       NOT NULL DEFAULT 0,
    sitter_earning          BIGINT       NOT NULL DEFAULT 0,
    sitter_penalty_amount   BIGINT       NOT NULL DEFAULT 0,
    settled_at              TIMESTAMPTZ,
    payout_available_at     TIMESTAMPTZ,
    payout_status           VARCHAR(20)  NOT NULL DEFAULT 'NONE',
    payout_paid_at          TIMESTAMPTZ,
    payout_transfer_ref     VARCHAR(100),
    payout_paid_by_admin_id VARCHAR(36),
    dispute_reason          TEXT,
    disputed_at             TIMESTAMPTZ,
    dispute_note            TEXT,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_payment_amount CHECK (amount > 0),
    CONSTRAINT chk_payment_status CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'DUPLICATE', 'ORPHANED')),
    CONSTRAINT chk_payment_method CHECK (payment_method IN ('VNPAY')),
    CONSTRAINT chk_payout_status CHECK (payout_status IN ('NONE', 'HOLDING', 'DISPUTED', 'READY_FOR_PAYOUT', 'PAID', 'CANCELLED'))
);

CREATE INDEX idx_payment_booking ON payment_transactions (booking_id);
CREATE INDEX idx_payment_payer_recent ON payment_transactions (payer_id, created_at DESC);
CREATE INDEX idx_payment_sitter_payout ON payment_transactions (sitter_id, payout_status);

CREATE TABLE refunds (
    id                      VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid()::text,
    booking_id              VARCHAR(36)  NOT NULL,
    payment_transaction_id  VARCHAR(36)  NOT NULL UNIQUE REFERENCES payment_transactions(id) ON DELETE CASCADE,
    payer_id                VARCHAR(36)  NOT NULL,
    amount                  BIGINT       NOT NULL,
    reason                  VARCHAR(30)  NOT NULL,
    method                  VARCHAR(20)  NOT NULL DEFAULT 'BANK_TRANSFER',
    status                  VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    refund_bank_info        VARCHAR(255),
    transfer_ref            VARCHAR(100),
    failure_reason          TEXT,
    processed_by_admin_id   VARCHAR(36),
    requested_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    completed_at            TIMESTAMPTZ,
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_refund_amount CHECK (amount > 0),
    CONSTRAINT chk_refund_reason CHECK (reason IN ('CANCELLATION', 'DUPLICATE_PAYMENT', 'ORPHANED_PAYMENT', 'DISPUTE_REFUND')),
    CONSTRAINT chk_refund_method CHECK (method IN ('BANK_TRANSFER', 'VNPAY_REFUND')),
    CONSTRAINT chk_refund_status CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED'))
);

CREATE INDEX idx_refunds_status_requested ON refunds (status, requested_at DESC);
