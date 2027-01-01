-- V2: Customers, Scheduled Bookings (with overlap prevention), and Walk-In Queue

-- Built-in PostgreSQL extension needed to combine "=" (barber_id) and "&&" (time overlap)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Bonus fix from Audit #13: enforce case-insensitive unique staff emails
CREATE UNIQUE INDEX uq_users_email_lower ON users (LOWER(email));

CREATE TABLE customers (
                           customer_id   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
                           shop_id       UUID         NOT NULL REFERENCES shops(shop_id),
                           phone_number  VARCHAR(20)  NOT NULL,
                           name          VARCHAR(150) NOT NULL,
                           email         VARCHAR(255),
                           no_show_count INT          NOT NULL DEFAULT 0 CHECK (no_show_count >= 0),
                           notes         TEXT,
                           created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
                           UNIQUE (shop_id, phone_number)
);

CREATE TABLE bookings (
                          booking_id       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
                          shop_id          UUID        NOT NULL REFERENCES shops(shop_id),
                          booking_code     VARCHAR(20) NOT NULL UNIQUE,
                          customer_id      UUID        NOT NULL REFERENCES customers(customer_id),
                          barber_id        UUID        NOT NULL REFERENCES barbers(barber_id),
                          start_time       TIMESTAMPTZ NOT NULL,
                          end_time         TIMESTAMPTZ NOT NULL,
                          status           VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                              CHECK (status IN ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
                          reminder_sent_at TIMESTAMPTZ,
                          confirmed_at     TIMESTAMPTZ,
                          created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
                          CHECK (end_time > start_time),

    -- Database-level double-booking prevention!
    -- Half-open range '[)' means 15:00-15:30 and 15:30-16:00 do NOT overlap.
                          CONSTRAINT no_overlapping_active_bookings
                              EXCLUDE USING gist (
            barber_id WITH =,
            tstzrange(start_time, end_time, '[)') WITH &&
        )
        WHERE (status IN ('PENDING', 'CONFIRMED', 'IN_PROGRESS'))
);

CREATE TABLE booking_services (
                                  booking_service_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                  booking_id         UUID NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
                                  service_id         UUID NOT NULL REFERENCES services(service_id),
                                  UNIQUE (booking_id, service_id)
);

CREATE TABLE queue_tickets (
                               queue_ticket_id UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
                               shop_id         UUID         NOT NULL REFERENCES shops(shop_id),
                               queue_date      DATE         NOT NULL,
                               queue_number    INT          NOT NULL CHECK (queue_number > 0),
                               customer_id     UUID         REFERENCES customers(customer_id),
                               guest_name      VARCHAR(150) NOT NULL,
                               barber_id       UUID         REFERENCES barbers(barber_id),
                               source          VARCHAR(20)  NOT NULL CHECK (source IN ('CUSTOMER_QR', 'BARBER_MANUAL')),
                               status          VARCHAR(20)  NOT NULL DEFAULT 'WAITING'
                                   CHECK (status IN ('WAITING', 'CALLED', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED', 'CANCELLED')),
                               joined_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
                               called_at       TIMESTAMPTZ,
                               completed_at    TIMESTAMPTZ,
                               UNIQUE (shop_id, queue_date, queue_number)
);

CREATE TABLE queue_ticket_services (
                                       queue_ticket_service_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                       queue_ticket_id         UUID NOT NULL REFERENCES queue_tickets(queue_ticket_id) ON DELETE CASCADE,
                                       service_id              UUID NOT NULL REFERENCES services(service_id),
                                       UNIQUE (queue_ticket_id, service_id)
);

-- Indexes for fast queries & reminder job
CREATE INDEX idx_customers_shop_id           ON customers(shop_id);
CREATE INDEX idx_bookings_shop_start         ON bookings(shop_id, start_time);
CREATE INDEX idx_bookings_reminder_due       ON bookings(start_time)
    WHERE status = 'PENDING' AND reminder_sent_at IS NULL;
CREATE INDEX idx_queue_tickets_shop_date_st  ON queue_tickets(shop_id, queue_date, status);