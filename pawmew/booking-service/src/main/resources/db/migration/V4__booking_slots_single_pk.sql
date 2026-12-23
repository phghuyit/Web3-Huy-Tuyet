ALTER TABLE booking_slots
    ADD COLUMN IF NOT EXISTS id VARCHAR(36) DEFAULT gen_random_uuid()::text NOT NULL;

ALTER TABLE booking_slots
    DROP CONSTRAINT IF EXISTS booking_slots_pkey;

ALTER TABLE booking_slots
    ADD PRIMARY KEY (id);

CREATE INDEX IF NOT EXISTS idx_booking_slots_detail_schedule
    ON booking_slots (booking_detail_id, schedule_id);
