CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. users (Đăng ký kích hoạt trực tiếp, không dùng OTP Email; xóa mềm)
CREATE TABLE users (
    id            VARCHAR(36)         PRIMARY KEY DEFAULT gen_random_uuid()::text,
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(150) NOT NULL,
    phone         VARCHAR(20),
    avatar_url    VARCHAR(500),
    role          VARCHAR(20)  NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at    TIMESTAMPTZ,
    CONSTRAINT chk_users_role   CHECK (role IN ('CUSTOMER', 'PET_SITTER', 'ADMIN')),
    CONSTRAINT chk_users_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'BANNED'))
);

CREATE UNIQUE INDEX uq_users_email_active
    ON users (email) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX uq_users_phone_active
    ON users (phone) WHERE deleted_at IS NULL AND phone IS NOT NULL;

-- 2. animal_categories (Danh mục loài động vật)
CREATE TABLE animal_categories (
    id            VARCHAR(36)         PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name          VARCHAR(100) NOT NULL,
    slug          VARCHAR(120) NOT NULL UNIQUE,
    icon_url      VARCHAR(500),
    description   TEXT,
    display_order INT          NOT NULL DEFAULT 0,
    is_active     BOOLEAN      NOT NULL DEFAULT true
);

-- 3. sitter_profiles (Shared PK = users.id; gộp gọn ảnh KYC & TK ngân hàng nhận lương tháng)
CREATE TABLE sitter_profiles (
    user_id               VARCHAR(36)         PRIMARY KEY REFERENCES users(id),
    bio                   TEXT,
    experience_years      INT          NOT NULL DEFAULT 0,
    certifications        TEXT,
    province              VARCHAR(100),
    district              VARCHAR(100),
    address_detail        VARCHAR(300),
    facility_photo_urls   JSONB,
    kyc_document_urls     JSONB,
    bank_name             VARCHAR(100),
    bank_account_no       VARCHAR(50),
    bank_account_holder   VARCHAR(150),
    kyc_status            VARCHAR(20)  NOT NULL DEFAULT 'DRAFT',
    kyc_submitted_at      TIMESTAMPTZ,
    kyc_reviewed_at       TIMESTAMPTZ,
    kyc_reviewed_by       VARCHAR(36)         REFERENCES users(id),
    kyc_reject_reason     TEXT,
    is_accepting_bookings BOOLEAN      NOT NULL DEFAULT true,
    rating_sum            BIGINT       NOT NULL DEFAULT 0,
    rating_count          INT          NOT NULL DEFAULT 0,
    rating                NUMERIC(3,2) NOT NULL DEFAULT 0.00,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_sitter_experience    CHECK (experience_years >= 0),
    CONSTRAINT chk_sitter_kyc_status    CHECK (kyc_status IN ('DRAFT', 'PENDING', 'VERIFIED', 'REJECTED')),
    CONSTRAINT chk_sitter_kyc_submit    CHECK (kyc_status = 'DRAFT' OR kyc_submitted_at IS NOT NULL),
    CONSTRAINT chk_sitter_kyc_review    CHECK (
        kyc_status NOT IN ('VERIFIED', 'REJECTED')
        OR (kyc_reviewed_at IS NOT NULL AND kyc_reviewed_by IS NOT NULL)
    ),
    CONSTRAINT chk_sitter_kyc_reject    CHECK (kyc_status <> 'REJECTED' OR kyc_reject_reason IS NOT NULL),
    CONSTRAINT chk_sitter_verified_addr CHECK (
        kyc_status <> 'VERIFIED'
        OR (province IS NOT NULL AND district IS NOT NULL AND address_detail IS NOT NULL)
    ),
    CONSTRAINT chk_sitter_rating_sum    CHECK (rating_sum >= 0),
    CONSTRAINT chk_sitter_rating_count  CHECK (rating_count >= 0),
    CONSTRAINT chk_sitter_rating_range  CHECK (rating >= 0.00 AND rating <= 5.00)
);

CREATE INDEX idx_sitter_profiles_search
    ON sitter_profiles (province, district, rating DESC)
    WHERE kyc_status = 'VERIFIED' AND is_accepting_bookings = true;
CREATE INDEX idx_sitter_profiles_kyc_queue
    ON sitter_profiles (kyc_submitted_at)
    WHERE kyc_status = 'PENDING';

-- 4. pets (birth_date validate @PastOrPresent ở tầng Java theo Asia/Ho_Chi_Minh, tránh lệch UTC)
CREATE TABLE pets (
    id                 VARCHAR(36)         PRIMARY KEY DEFAULT gen_random_uuid()::text,
    owner_id           VARCHAR(36)         NOT NULL REFERENCES users(id),
    animal_category_id VARCHAR(36)         NOT NULL REFERENCES animal_categories(id),
    name               VARCHAR(100) NOT NULL,
    breed              VARCHAR(100),
    gender             VARCHAR(10),
    birth_date         DATE,
    weight_kg          NUMERIC(5,2),
    is_neutered        BOOLEAN,
    vaccination_status VARCHAR(20)  NOT NULL DEFAULT 'UNKNOWN',
    medical_notes      TEXT,
    avatar_url         VARCHAR(500),
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at         TIMESTAMPTZ,
    CONSTRAINT chk_pets_gender      CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE')),
    CONSTRAINT chk_pets_weight      CHECK (weight_kg IS NULL OR weight_kg > 0),
    CONSTRAINT chk_pets_vaccination CHECK (
        vaccination_status IN ('UNKNOWN', 'NOT_VACCINATED', 'PARTIAL', 'UP_TO_DATE')
    )
);

CREATE INDEX idx_pets_owner ON pets (owner_id) WHERE deleted_at IS NULL;

-- 5. sitter_services (Bảng giá theo dịch vụ + loài)
CREATE TABLE sitter_services (
    id                 VARCHAR(36)         PRIMARY KEY DEFAULT gen_random_uuid()::text,
    sitter_id          VARCHAR(36)         NOT NULL REFERENCES sitter_profiles(user_id),
    service_type       VARCHAR(30)  NOT NULL,
    animal_category_id VARCHAR(36)         NOT NULL REFERENCES animal_categories(id),
    base_price         BIGINT       NOT NULL,
    duration_minutes   INT,
    max_pet_weight_kg  NUMERIC(5,2),
    description        TEXT,
    is_active          BOOLEAN      NOT NULL DEFAULT true,
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at         TIMESTAMPTZ,
    CONSTRAINT chk_sitter_services_type     CHECK (service_type IN ('BOARDING', 'WALKING', 'GROOMING', 'DROP_IN')),
    CONSTRAINT chk_sitter_services_price    CHECK (base_price > 0),
    CONSTRAINT chk_sitter_services_duration CHECK (
        (service_type = 'BOARDING' AND duration_minutes IS NULL)
        OR (service_type <> 'BOARDING' AND duration_minutes BETWEEN 15 AND 480)
    ),
    CONSTRAINT chk_sitter_services_weight   CHECK (max_pet_weight_kg IS NULL OR max_pet_weight_kg > 0)
);

CREATE UNIQUE INDEX uq_sitter_services_active
    ON sitter_services (sitter_id, service_type, animal_category_id)
    WHERE deleted_at IS NULL;
CREATE INDEX idx_sitter_services_filter
    ON sitter_services (animal_category_id, service_type, base_price)
    WHERE deleted_at IS NULL AND is_active = true;

-- 6. news_categories
CREATE TABLE news_categories (
    id            VARCHAR(36)         PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name          VARCHAR(120) NOT NULL,
    slug          VARCHAR(150) NOT NULL UNIQUE,
    description   TEXT,
    display_order INT          NOT NULL DEFAULT 0,
    is_active     BOOLEAN      NOT NULL DEFAULT true
);

-- 7. news (Metadata nhẹ — tối ưu Redis Cache)
CREATE TABLE news (
    id                 VARCHAR(36)         PRIMARY KEY DEFAULT gen_random_uuid()::text,
    news_category_id   VARCHAR(36)         NOT NULL REFERENCES news_categories(id),
    animal_category_id VARCHAR(36)         REFERENCES animal_categories(id),
    author_id          VARCHAR(36)         NOT NULL REFERENCES users(id),
    title              VARCHAR(255) NOT NULL,
    slug               VARCHAR(280) NOT NULL UNIQUE,
    summary            VARCHAR(500),
    thumbnail_url      VARCHAR(500),
    status             VARCHAR(20)  NOT NULL DEFAULT 'DRAFT',
    view_count         BIGINT       NOT NULL DEFAULT 0,
    is_featured        BOOLEAN      NOT NULL DEFAULT false,
    published_at       TIMESTAMPTZ,
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_news_status     CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT chk_news_published  CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL),
    CONSTRAINT chk_news_view_count CHECK (view_count >= 0)
);

CREATE INDEX idx_news_published ON news (status, published_at DESC);
CREATE INDEX idx_news_category  ON news (news_category_id, status);

-- 8. news_contents (Nội dung HTML tách 1-1)
CREATE TABLE news_contents (
    news_id      VARCHAR(36)        PRIMARY KEY REFERENCES news(id) ON DELETE CASCADE,
    content_html TEXT        NOT NULL,
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed data cơ bản cho pawmew_identity_db (chạy lại an toàn)
INSERT INTO animal_categories (name, slug, description, display_order, is_active) VALUES
('Chó',       'cho',       'Các giống chó cảnh và chó nuôi gia đình', 1, true),
('Mèo',       'meo',       'Các giống mèo cảnh và mèo nhà',           2, true),
('Chim cảnh', 'chim-canh', 'Các loài chim cảnh nuôi trong lồng',      3, true),
('Hamster',   'hamster',   'Chuột Hamster và thú nhỏ',                4, true),
('Thỏ cảnh',  'tho-canh',  'Các giống thỏ kiểng nuôi trong nhà',      5, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO news_categories (name, slug, description, display_order, is_active) VALUES
('Cẩm nang chăm sóc', 'cam-nang-cham-soc', 'Hướng dẫn chăm sóc thú cưng hằng ngày', 1, true),
('Dinh dưỡng',        'dinh-duong',        'Kiến thức khẩu phần ăn cho thú cưng',   2, true),
('Sức khỏe thú cưng', 'suc-khoe-thu-cung', 'Tiêm phòng và phòng ngừa bệnh lý',      3, true),
('Tin tức PawMew',    'tin-tuc-pawmew',    'Thông báo và cập nhật từ hệ thống',     4, true)
ON CONFLICT (slug) DO NOTHING;
