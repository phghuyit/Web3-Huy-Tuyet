-- Existing reviews have no separate edit timestamps, so both columns remain nullable.
ALTER TABLE reviews
    ADD COLUMN user_updated_at TIMESTAMPTZ,
    ADD COLUMN sitter_updated_at TIMESTAMPTZ;
