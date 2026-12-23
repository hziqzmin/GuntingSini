-- V1: Core schema for GuntingSini MVP (Slice 1) using UUID primary keys

CREATE TABLE shops (
    shop_id      UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    slug         VARCHAR(100) NOT NULL UNIQUE,
    name         VARCHAR(255) NOT NULL,
    address      TEXT         NOT NULL,
    phone        VARCHAR(20)  NOT NULL,
    email        VARCHAR(255),
    opening_time TIME         NOT NULL,
    closing_time TIME         NOT NULL,
    timezone     VARCHAR(50)  NOT NULL DEFAULT 'Asia/Kuala_Lumpur',
    is_active    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE users (
    user_id       UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id       UUID         NOT NULL REFERENCES shops(shop_id),
    full_name     VARCHAR(255) NOT NULL,
    phone         VARCHAR(20)  NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('OWNER', 'BARBER')),
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE barbers (
    barber_id       UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id         UUID          NOT NULL REFERENCES shops(shop_id),
    user_id         UUID          NOT NULL UNIQUE REFERENCES users(user_id),
    display_name    VARCHAR(255)  NOT NULL,
    photo_url       VARCHAR(500),
    bio             TEXT,
    commission_rate NUMERIC(5, 2) NOT NULL CHECK (commission_rate >= 0 AND commission_rate <= 100),
    is_available    BOOLEAN       NOT NULL DEFAULT TRUE,
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE services (
    service_id       UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id          UUID           NOT NULL REFERENCES shops(shop_id),
    name             VARCHAR(120)   NOT NULL,
    category         VARCHAR(50)    NOT NULL,
    description      TEXT,
    price            NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    duration_minutes INT            NOT NULL CHECK (duration_minutes > 0),
    image_url        VARCHAR(500),
    is_active        BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ    NOT NULL DEFAULT now()
);

-- Indexes for fast shop-scoped queries
CREATE INDEX idx_users_shop_id    ON users(shop_id);
CREATE INDEX idx_barbers_shop_id  ON barbers(shop_id);
CREATE INDEX idx_services_shop_id ON services(shop_id, is_active);