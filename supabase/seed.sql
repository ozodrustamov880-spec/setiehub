-- ==============================================================================
-- SITEHUB MARKETPLACE — INITIAL SEED DATA
-- ==============================================================================

-- 1. PLATFORM SETTINGS
INSERT INTO platform_settings (
    id, commission_type, commission_amount, platform_card, platform_holder, platform_bank, support_phone, support_telegram, payout_min_limit
) VALUES (
    'default',
    'fixed',
    10000,
    '8600 4501 2289 7712',
    'SITEHUB MARKETPLACE MCHJ',
    'Kapitalbank ATB',
    '+998 90 123 45 67',
    '@sitehub_support',
    100000
) ON CONFLICT (id) DO UPDATE SET
    commission_type = EXCLUDED.commission_type,
    commission_amount = EXCLUDED.commission_amount;

-- 2. INITIAL USERS & PROFILES
INSERT INTO profiles (id, email, full_name, role, avatar_url, bio, phone, rating, sales_count) VALUES
('00000000-0000-0000-0000-000000000001', 'ozodrustamov880@gmail.com', 'Ozodbek Rustamov', 'admin', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'SiteHub asoschisi va bosh ma''muri', '+998901234567', 5.0, 0),
('00000000-0000-0000-0000-000000000002', 'azizbek@sitehub.uz', 'Azizbek Rahimov', 'developer', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', 'Full-stack veb-dasturchi (React, Node.js, Express)', '+998912345678', 4.95, 38),
('00000000-0000-0000-0000-000000000003', 'malika@sitehub.uz', 'Malika Sobirova', 'developer', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'UI/UX dizayner & Frontend mutaxassisi (Next.js, Vue)', '+998933456789', 4.88, 42),
('00000000-0000-0000-0000-000000000004', 'jasur@sitehub.uz', 'Jasur Qodirov', 'developer', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150', 'Backend & CRM arxitektori (Python, Go, PostgreSQL)', '+998944567890', 4.75, 17),
('00000000-0000-0000-0000-000000000005', 'otabek@client.uz', 'Otabek Umarov', 'client', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Tadbirkor, Toshkent', '+998991112233', 5.0, 0)
ON CONFLICT (email) DO NOTHING;

-- 3. DEVELOPER BALANCES
INSERT INTO developer_balances (developer_id, available_balance, pending_balance, total_withdrawn, payout_card_number, payout_card_holder) VALUES
('00000000-0000-0000-0000-000000000002', 4500000, 2210000, 18500000, '9860 1201 3344 5566', 'AZIZBEK RAHIMOV'),
('00000000-0000-0000-0000-000000000003', 3800000, 950000, 14200000, '8600 4402 1122 9988', 'MALIKA SOBIROVA'),
('00000000-0000-0000-0000-000000000004', 2100000, 0, 7800000, '9860 7701 5522 1133', 'JASUR QODIROV')
ON CONFLICT (developer_id) DO NOTHING;

-- 4. CATEGORIES
INSERT INTO categories (slug, icon, name_uz, name_ru, name_en, display_order) VALUES
('landing', '🚀', 'Landing Page', 'Лендинг', 'Landing Page', 1),
('shop', '🛍️', 'Internet Do''kon', 'Интернет-магазин', 'E-Commerce', 2),
('restaurant', '🍽️', 'Restoran & Kafe', 'Рестораны и Кафе', 'Restaurants', 3),
('hotel', '🏨', 'Mehmonxona & Turizm', 'Отели и Туризм', 'Hotels', 4),
('portfolio', '🎨', 'Portfolio & Rezyume', 'Портфолио', 'Portfolio', 5),
('blog', '📰', 'Yangiliklar & Blog', 'Новости & Блог', 'Blog & News', 6),
('education', '🎓', 'Ta''lim & Kurslar', 'Образование', 'Education', 7),
('corporate', '🏢', 'Korporativ Sayt', 'Корпоративные', 'Corporate', 8),
('crm', '📊', 'CRM & Dashboard', 'CRM и Панели', 'CRM & Dashboard', 9),
('webapp', '⚡', 'Web Ilova (SaaS)', 'Веб-приложения', 'Web Apps', 10),
('telegram', '✈️', 'Telegram WebApp', 'Telegram WebApp', 'Telegram WebApp', 11)
ON CONFLICT (slug) DO NOTHING;

-- 5. INITIAL PROJECTS
INSERT INTO projects (
    id, slug, title, description, price, category_slug, developer_id, developer_name, developer_avatar,
    developer_rating, developer_sales, screenshots, demo_url, download_url, tech_stack, status, rating, sales_count, is_new, domain_price
) VALUES
(
    '10000000-0000-0000-0000-000000000001',
    'solis-restaurant-pro',
    'Solis — Premium Restoran va Kafe Sayti',
    'Restoranlar, kafelar va lounge-barlar uchun zamonaviy onlayn menyu, stol bron qilish tizimi va estetik dizaynga ega to''liq tayyor web-sayt.',
    1850000,
    'restaurant',
    '00000000-0000-0000-0000-000000000002',
    'Azizbek Rahimov',
    'A',
    4.95,
    38,
    ARRAY['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60'],
    'https://solis-restaurant-demo.netlify.app',
    'https://solis-restaurant-demo.netlify.app',
    ARRAY['HTML5', 'CSS3', 'JavaScript', 'PostgreSQL'],
    'APPROVED',
    4.9,
    24,
    true,
    120000
),
(
    '10000000-0000-0000-0000-000000000002',
    'modax-ecommerce-fashion',
    'ModaX — Kiyim-Kechak va Moda Internet Do''koni',
    'Kiyim, poyabzal va aksessuarlar do''koni uchun mukammal e-tijorat yechimi. Savat, to''lov tizimlari va qulay filtrlar bilan.',
    2400000,
    'shop',
    '00000000-0000-0000-0000-000000000003',
    'Malika Sobirova',
    'M',
    4.88,
    42,
    ARRAY['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=60'],
    'https://modax-store-demo.netlify.app',
    'https://modax-store-demo.netlify.app',
    ARRAY['Vue 3', 'TailwindCSS', 'Pinia'],
    'APPROVED',
    4.8,
    31,
    false,
    120000
),
(
    '10000000-0000-0000-0000-000000000003',
    'nexus-crm-dashboard',
    'Nexus — Savdo va Mijozlarni Boshqarish CRM Paneli',
    'Kichik va o''rta bizneslar uchun sotuvlar tahlili, mijozlar bazasi va xodimlar faoliyatini nazorat qiluvchi qulay boshqaruv paneli.',
    3200000,
    'crm',
    '00000000-0000-0000-0000-000000000002',
    'Azizbek Rahimov',
    'A',
    4.95,
    38,
    ARRAY['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=60'],
    'https://nexus-crm-dashboard.netlify.app',
    'https://nexus-crm-dashboard.netlify.app',
    ARRAY['HTML5', 'CSS Grid', 'Chart.js', 'Vanilla JS'],
    'APPROVED',
    5.0,
    19,
    true,
    120000
),
(
    '10000000-0000-0000-0000-000000000004',
    'oasis-hotel-resort',
    'Oasis Resort & Spa — Mehmonxona va Xonalar Bron Qilish',
    'Mehmonxona, dam olish maskani va sanatoriylar uchun bron qilish kalendari bilan ta''minlangan dizayn.',
    2100000,
    'hotel',
    '00000000-0000-0000-0000-000000000004',
    'Jasur Qodirov',
    'J',
    4.75,
    17,
    ARRAY['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=60'],
    'https://oasis-hotel-demo.netlify.app',
    'https://oasis-hotel-demo.netlify.app',
    ARRAY['HTML5', 'CSS3', 'JavaScript'],
    'APPROVED',
    4.7,
    12,
    false,
    120000
),
(
    '10000000-0000-0000-0000-000000000005',
    'vertex-saas-landing',
    'Vertex — Startap va Mobil Ilova Uchun Konversion Landing',
    'Yuqori konversiyali landing sahifasi. FAQ, narxlar jadvali, interaktiv animatsiyalar va lead yig''ish formasi mavjud.',
    950000,
    'landing',
    '00000000-0000-0000-0000-000000000003',
    'Malika Sobirova',
    'M',
    4.88,
    42,
    ARRAY['https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60'],
    'https://vertex-landing-page.netlify.app',
    'https://vertex-landing-page.netlify.app',
    ARRAY['HTML5', 'CSS Animation', 'JS'],
    'APPROVED',
    4.9,
    48,
    true,
    120000
)
ON CONFLICT (slug) DO NOTHING;

-- 6. DEMO ORDERS
INSERT INTO orders (
    id, order_number, customer_id, customer_name, developer_id, developer_name,
    project_id, project_title, base_price, extras_price, domain_price, total_amount,
    commission_amount, developer_amount, status, payment_method, payment_status,
    domain_name, domain_status, domain_registrar, is_paid_out
) VALUES (
    '20000000-0000-0000-0000-000000000001',
    'SH-9082',
    '00000000-0000-0000-0000-000000000005',
    'Otabek Umarov',
    '00000000-0000-0000-0000-000000000002',
    'Azizbek Rahimov',
    '10000000-0000-0000-0000-000000000001',
    'Solis — Premium Restoran va Kafe Sayti',
    1850000,
    250000,
    120000,
    2220000,
    10000,
    2210000,
    'IN_PROGRESS',
    'click',
    'PAID',
    'solisrestaurant.uz',
    'CONFIGURED',
    'UZINFOCOM',
    false
) ON CONFLICT (order_number) DO NOTHING;
