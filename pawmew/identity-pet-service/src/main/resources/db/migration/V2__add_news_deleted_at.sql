ALTER TABLE news
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_news_active
    ON news (status, published_at DESC)
    WHERE deleted_at IS NULL;
