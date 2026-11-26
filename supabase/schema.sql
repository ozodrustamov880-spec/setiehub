-- ==============================================================================
-- SITEHUB MARKETPLACE — TO'LIQ SUPABASE POSTGRESQL MA'LUMOTLAR BAZASI SXEMASI
-- ==============================================================================
-- Muallif: SiteHub DevOps & Backend Architect
-- Maqsad: profiles, categories, projects, orders, payments, transactions,
--         developer_balances, messages, notifications, reviews, complaints, platform_settings
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'developer', 'client');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE project_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DRAFT');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM (
        'PENDING',
        'ACCEPTED',
        'IN_PROGRESS',
        'COMPLETED',
        'DELIVERED',
        'CANCELLED',
        'REFUNDED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_provider AS ENUM ('click', 'payme', 'visa', 'balance');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES TABLE (Supabase Auth & foydalanuvchilar ma'lumotlari)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'client' NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    phone VARCHAR(50),
    telegram_handle VARCHAR(100),
    skills TEXT[] DEFAULT '{}',
    rating NUMERIC(3, 2) DEFAULT 5.00,
    sales_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    icon VARCHAR(20) DEFAULT '🚀',
    name_uz VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. PROJECTS / SITES TABLE
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price BIGINT NOT NULL CHECK (price >= 0),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    category_slug VARCHAR(100) NOT NULL,
    developer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    developer_name VARCHAR(255) NOT NULL,
    developer_avatar TEXT,
    developer_rating NUMERIC(3, 2) DEFAULT 5.0,
    developer_sales INTEGER DEFAULT 0,
    screenshots TEXT[] NOT NULL DEFAULT '{}',
    demo_url TEXT,
    download_url TEXT,
    tech_stack TEXT[] DEFAULT '{}',
    status project_status DEFAULT 'APPROVED',
    rating NUMERIC(3, 2) DEFAULT 5.0,
    sales_count INTEGER DEFAULT 0,
    is_new BOOLEAN DEFAULT true,
    domain_price BIGINT DEFAULT 120000,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    customer_name VARCHAR(255) NOT NULL,
    developer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    developer_name VARCHAR(255) NOT NULL,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    project_title VARCHAR(255) NOT NULL,
    base_price BIGINT NOT NULL CHECK (base_price >= 0),
    extras_price BIGINT DEFAULT 0 CHECK (extras_price >= 0),
    domain_price BIGINT DEFAULT 0 CHECK (domain_price >= 0),
    total_amount BIGINT NOT NULL CHECK (total_amount >= 0),
    commission_amount BIGINT NOT NULL DEFAULT 10000 CHECK (commission_amount >= 0),
    developer_amount BIGINT NOT NULL CHECK (developer_amount >= 0),
    status order_status DEFAULT 'PENDING' NOT NULL,
    payment_method payment_provider DEFAULT 'click' NOT NULL,
    payment_status payment_status DEFAULT 'PENDING' NOT NULL,
    domain_name VARCHAR(255),
    domain_status VARCHAR(50) DEFAULT 'PENDING',
    domain_registrar VARCHAR(100) DEFAULT 'UZINFOCOM',
    is_paid_out BOOLEAN DEFAULT false,
    customer_note TEXT,
    cancellation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    provider payment_provider NOT NULL,
    provider_transaction_id VARCHAR(255),
    amount BIGINT NOT NULL CHECK (amount > 0),
    currency VARCHAR(10) DEFAULT 'UZS',
    status payment_status DEFAULT 'PENDING',
    payment_url TEXT,
    payload JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 8. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL, -- 'ORDER_PAYMENT', 'DEVELOPER_PAYOUT', 'COMMISSION_FEE', 'REFUND'
    amount BIGINT NOT NULL,
    direction VARCHAR(10) NOT NULL CHECK (direction IN ('IN', 'OUT')),
    status VARCHAR(50) DEFAULT 'COMPLETED',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. DEVELOPER BALANCES & PAYOUTS TABLE
CREATE TABLE IF NOT EXISTS developer_balances (
    developer_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    available_balance BIGINT DEFAULT 0 CHECK (available_balance >= 0),
    pending_balance BIGINT DEFAULT 0 CHECK (pending_balance >= 0),
    total_withdrawn BIGINT DEFAULT 0 CHECK (total_withdrawn >= 0),
    payout_card_number VARCHAR(50),
    payout_card_holder VARCHAR(255),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount BIGINT NOT NULL CHECK (amount > 0),
    card_number VARCHAR(50) NOT NULL,
    card_holder VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- 10. MESSAGES TABLE (Chat tizimi)
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    attachment_url TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'INFO', -- 'ORDER', 'PAYMENT', 'CHAT', 'SYSTEM'
    reference_id VARCHAR(255),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    author_name VARCHAR(255) NOT NULL,
    author_avatar TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 13. COMPLAINTS TABLE (Shikoyatlar)
CREATE TABLE IF NOT EXISTS complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    target_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    reason VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'OPEN', -- 'OPEN', 'RESOLVED', 'DISMISSED'
    admin_response TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- 14. PLATFORM SETTINGS TABLE (Boshqariladigan komissiya va rekvizitlar)
CREATE TABLE IF NOT EXISTS platform_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    commission_type VARCHAR(20) DEFAULT 'fixed', -- 'fixed' yoki 'percentage'
    commission_amount BIGINT DEFAULT 10000, -- 10,000 UZS yoki foiz qiymati
    platform_card VARCHAR(50) DEFAULT '8600 4501 2289 7712',
    platform_holder VARCHAR(255) DEFAULT 'SITEHUB MARKETPLACE MCHJ',
    platform_bank VARCHAR(255) DEFAULT 'Kapitalbank ATB',
    support_phone VARCHAR(50) DEFAULT '+998 90 123 45 67',
    support_telegram VARCHAR(100) DEFAULT '@sitehub_support',
    payout_min_limit BIGINT DEFAULT 100000,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 15. INDEXES (Tezkor qidiruv va filtrlash uchun)
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category_slug);
CREATE INDEX IF NOT EXISTS idx_projects_developer ON projects(developer_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_developer ON orders(developer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_messages_order ON messages(order_id);
CREATE INDEX IF NOT EXISTS idx_messages_participants ON messages(sender_id, recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

-- 16. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: Hammaga o'qish ochiq, har kim o'zinikini tahrirlaydi, admin to'liq boshqaradi
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Projects: APPROVED loyihalarni hamma ko'radi; developer o'zinikini boshqaradi
CREATE POLICY "Public approved projects are viewable by everyone" ON projects FOR SELECT USING (status = 'APPROVED' OR auth.uid() = developer_id);
CREATE POLICY "Developers can insert own projects" ON projects FOR INSERT WITH CHECK (auth.uid() = developer_id);
CREATE POLICY "Developers can update own projects" ON projects FOR UPDATE USING (auth.uid() = developer_id);
CREATE POLICY "Developers can delete own projects" ON projects FOR DELETE USING (auth.uid() = developer_id);

-- Orders: Faqat buyurtmachi, developer yoki admin ko'radi
CREATE POLICY "Orders visible to participants" ON orders FOR SELECT USING (
    auth.uid() = customer_id OR auth.uid() = developer_id
);

-- Messages: Faqat yuboruvchi va qabul qiluvchi ko'radi
CREATE POLICY "Messages visible to participants" ON messages FOR SELECT USING (
    auth.uid() = sender_id OR auth.uid() = recipient_id
);
CREATE POLICY "Participants can insert messages" ON messages FOR INSERT WITH CHECK (
    auth.uid() = sender_id
);

-- Notifications: Faqat o'z egasi ko'radi
CREATE POLICY "Notifications visible to owner" ON notifications FOR SELECT USING (
    auth.uid() = user_id
);
