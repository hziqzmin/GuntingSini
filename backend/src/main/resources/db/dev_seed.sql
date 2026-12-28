-- Local development sample data ONLY (never run in production)
INSERT INTO shops (shop_id, slug, name, address, phone, email, opening_time, closing_time)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'kedai-gunting-ali',
    'Kedai Gunting Ali',
    'No. 12, Jalan Bukit Bintang, 55100 Kuala Lumpur',
    '+60123456789',
    'ali@guntingsini.my',
    '10:00',
    '22:00'
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO services (service_id, shop_id, name, category, description, price, duration_minutes)
VALUES
    ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'Classic Haircut', 'HAIRCUT', 'Clean scissor & clipper cut with styling', 25.00, 30),
    ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'Skin Fade', 'HAIRCUT', 'Zero fade blend with sharp lineup', 35.00, 40),
    ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111111', 'Beard Trim & Shape', 'BEARD', 'Hot towel trim and razor finish', 15.00, 15),
    ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111111', 'Haircut + Beard Combo', 'COMBO', 'Full cut, beard shape & wash', 45.00, 45)
ON CONFLICT (service_id) DO NOTHING;

-- Demo staff accounts (LOCAL DEV ONLY — password for both: devpass123)
-- Generated via: htpasswd -bnBC 10 "" "devpass123"
INSERT INTO users (user_id, shop_id, full_name, phone, email, password_hash, role)
VALUES
    ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111111', 'Haziq Owner', '+60120000001', 'owner@guntingsini.my', '$2a$10$.5pZR9PQ1kvDKbTWAVtpxOWbunsp/ZWrDuJgRi11XlR0WW2Xdxdya', 'OWNER'),
    ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111111', 'Abang Ali',   '+60120000002', 'ali@guntingsini.my',   '$2a$10$.5pZR9PQ1kvDKbTWAVtpxOWbunsp/ZWrDuJgRi11XlR0WW2Xdxdya', 'BARBER')
    ON CONFLICT (email) DO NOTHING;

-- Link both as active barbers (Owner cuts hair too!)
INSERT INTO barbers (barber_id, shop_id, user_id, display_name, bio, commission_rate)
VALUES
    ('44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333301', 'Boss Haziq', 'Founder & Master Barber', 100.00),
    ('44444444-4444-4444-4444-444444444402', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333302', 'Abang Ali',  'Skin fade & classic taper specialist', 60.00)
    ON CONFLICT (user_id) DO NOTHING;