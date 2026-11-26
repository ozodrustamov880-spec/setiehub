import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'sitehub_db.json');

export interface Profile {
  id: string;
  email: string;
  password_hash?: string;
  full_name: string;
  role: 'admin' | 'developer' | 'client';
  avatar_url?: string;
  bio?: string;
  phone?: string;
  telegram_handle?: string;
  skills?: string[];
  rating: number;
  sales_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  slug: string;
  icon: string;
  name_uz: string;
  name_ru: string;
  name_en: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  category_slug: string;
  category_id?: string;
  developer_id: string;
  developer_name: string;
  developer_avatar?: string;
  developer_rating: number;
  developer_sales: number;
  screenshots: string[];
  demo_url?: string;
  netlify_url?: string;
  download_url?: string;
  tech: string[];
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DRAFT';
  rating: number;
  sales_count: number;
  is_new: boolean;
  domain_price: number;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  customer_name: string;
  developer_id: string;
  developer_name: string;
  site_id: string;
  site_title: string;
  base_price: number;
  extras_price: number;
  domain_price: number;
  total: number;
  commission_amount: number;
  developer_amount: number;
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';
  payment_method: 'click' | 'payme' | 'visa' | 'balance';
  payment_status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  domain_name?: string;
  domain_status?: 'PENDING' | 'CONFIGURED' | 'ACTIVE';
  domain_registrar?: string;
  is_paid_out: boolean;
  customer_note?: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  provider: 'click' | 'payme' | 'visa';
  provider_transaction_id?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  payload?: any;
  created_at: string;
  completed_at?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  order_id?: string;
  type: 'ORDER_PAYMENT' | 'DEVELOPER_PAYOUT' | 'COMMISSION_FEE' | 'REFUND';
  amount: number;
  direction: 'IN' | 'OUT';
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  description: string;
  created_at: string;
}

export interface DeveloperBalance {
  developer_id: string;
  available_balance: number;
  pending_balance: number;
  total_withdrawn: number;
  payout_card_number?: string;
  payout_card_holder?: string;
  updated_at: string;
}

export interface Payout {
  id: string;
  developer_id: string;
  developer_name: string;
  amount: number;
  card_number: string;
  card_holder: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  admin_notes?: string;
  created_at: string;
  processed_at?: string;
}

export interface Message {
  id: string;
  order_id?: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  recipient_id: string;
  message: string;
  attachment_url?: string;
  is_read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'ORDER' | 'PAYMENT' | 'CHAT' | 'SYSTEM';
  reference_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  project_id: string;
  order_id?: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Complaint {
  id: string;
  order_id?: string;
  reporter_id: string;
  reporter_name: string;
  target_user_id?: string;
  reason: string;
  details: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  admin_response?: string;
  created_at: string;
  resolved_at?: string;
}

export interface PlatformSettings {
  id: string;
  commission_type: 'fixed' | 'percentage';
  commission_amount: number; // e.g. 10000 UZS or percentage
  platform_card: string;
  platform_holder: string;
  platform_bank: string;
  support_phone: string;
  support_telegram: string;
  payout_min_limit: number;
  updated_at: string;
}

export interface DatabaseSchema {
  profiles: Profile[];
  categories: Category[];
  projects: Project[];
  orders: Order[];
  payments: Payment[];
  transactions: Transaction[];
  developer_balances: DeveloperBalance[];
  payouts: Payout[];
  messages: Message[];
  notifications: Notification[];
  reviews: Review[];
  complaints: Complaint[];
  settings: PlatformSettings;
}

// Initial Database Seed
const INITIAL_DB: DatabaseSchema = {
  settings: {
    id: 'default',
    commission_type: 'fixed',
    commission_amount: 10000,
    platform_card: '8600 4501 2289 7712',
    platform_holder: 'SITEHUB MARKETPLACE MCHJ',
    platform_bank: 'Kapitalbank ATB',
    support_phone: '+998 90 123 45 67',
    support_telegram: '@sitehub_support',
    payout_min_limit: 100000,
    updated_at: new Date().toISOString()
  },
  profiles: [
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'ozodrustamov880@gmail.com',
      password_hash: '$2a$10$wT3wYfEa2p9tMkm9gL6xwe7k.6aL5kPjX7/3qO7o0YvL9zE5l62m2', // admin123
      full_name: 'Ozodbek Rustamov',
      role: 'admin',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      bio: 'SiteHub asoschisi va bosh ma\'muri',
      phone: '+998901234567',
      telegram_handle: '@ozodbek_dev',
      rating: 5.0,
      sales_count: 0,
      is_active: true,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: new Date().toISOString()
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'azizbek@sitehub.uz',
      password_hash: '$2a$10$wT3wYfEa2p9tMkm9gL6xwe7k.6aL5kPjX7/3qO7o0YvL9zE5l62m2',
      full_name: 'Azizbek Rahimov',
      role: 'developer',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      bio: 'Full-stack veb-dasturchi (React, Node.js, Express)',
      phone: '+998912345678',
      telegram_handle: '@aziz_dev',
      skills: ['React', 'Node.js', 'Tailwind', 'PostgreSQL'],
      rating: 4.95,
      sales_count: 38,
      is_active: true,
      created_at: '2026-01-10T00:00:00.000Z',
      updated_at: new Date().toISOString()
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      email: 'malika@sitehub.uz',
      password_hash: '$2a$10$wT3wYfEa2p9tMkm9gL6xwe7k.6aL5kPjX7/3qO7o0YvL9zE5l62m2',
      full_name: 'Malika Sobirova',
      role: 'developer',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: 'UI/UX dizayner & Frontend mutaxassisi (Next.js, Vue)',
      phone: '+998933456789',
      telegram_handle: '@malika_ui',
      skills: ['Vue 3', 'TailwindCSS', 'Figma', 'Next.js'],
      rating: 4.88,
      sales_count: 42,
      is_active: true,
      created_at: '2026-01-15T00:00:00.000Z',
      updated_at: new Date().toISOString()
    },
    {
      id: '00000000-0000-0000-0000-000000000004',
      email: 'jasur@sitehub.uz',
      password_hash: '$2a$10$wT3wYfEa2p9tMkm9gL6xwe7k.6aL5kPjX7/3qO7o0YvL9zE5l62m2',
      full_name: 'Jasur Qodirov',
      role: 'developer',
      avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
      bio: 'Backend & CRM arxitektori (Python, Go, PostgreSQL)',
      phone: '+998944567890',
      telegram_handle: '@jasur_arch',
      skills: ['Python', 'PostgreSQL', 'Docker', 'Redis'],
      rating: 4.75,
      sales_count: 17,
      is_active: true,
      created_at: '2026-01-20T00:00:00.000Z',
      updated_at: new Date().toISOString()
    },
    {
      id: '00000000-0000-0000-0000-000000000005',
      email: 'otabek@client.uz',
      password_hash: '$2a$10$wT3wYfEa2p9tMkm9gL6xwe7k.6aL5kPjX7/3qO7o0YvL9zE5l62m2',
      full_name: 'Otabek Umarov',
      role: 'client',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'Tadbirkor, Toshkent',
      phone: '+998991112233',
      rating: 5.0,
      sales_count: 0,
      is_active: true,
      created_at: '2026-02-01T00:00:00.000Z',
      updated_at: new Date().toISOString()
    }
  ],
  categories: [
    { id: 'cat-1', slug: 'landing', icon: '🚀', name_uz: 'Landing Page', name_ru: 'Лендинг', name_en: 'Landing Page', display_order: 1, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-2', slug: 'shop', icon: '🛍️', name_uz: 'Internet Do\'kon', name_ru: 'Интернет-магазин', name_en: 'E-Commerce', display_order: 2, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-3', slug: 'restaurant', icon: '🍽️', name_uz: 'Restoran & Kafe', name_ru: 'Рестораны и Кафе', name_en: 'Restaurants', display_order: 3, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-4', slug: 'hotel', icon: '🏨', name_uz: 'Mehmonxona & Turizm', name_ru: 'Отели и Туризм', name_en: 'Hotels', display_order: 4, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-5', slug: 'portfolio', icon: '🎨', name_uz: 'Portfolio & Rezyume', name_ru: 'Портфолио', name_en: 'Portfolio', display_order: 5, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-6', slug: 'blog', icon: '📰', name_uz: 'Yangiliklar & Blog', name_ru: 'Новости & Блог', name_en: 'Blog & News', display_order: 6, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-7', slug: 'education', icon: '🎓', name_uz: 'Ta\'lim & Kurslar', name_ru: 'Образование', name_en: 'Education', display_order: 7, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-8', slug: 'corporate', icon: '🏢', name_uz: 'Korporativ Sayt', name_ru: 'Корпоративные', name_en: 'Corporate', display_order: 8, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-9', slug: 'crm', icon: '📊', name_uz: 'CRM & Dashboard', name_ru: 'CRM и Панели', name_en: 'CRM & Dashboard', display_order: 9, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-10', slug: 'webapp', icon: '⚡', name_uz: 'Web Ilova (SaaS)', name_ru: 'Веб-приложения', name_en: 'Web Apps', display_order: 10, is_active: true, created_at: '2026-01-01' },
    { id: 'cat-11', slug: 'telegram', icon: '✈️', name_uz: 'Telegram WebApp', name_ru: 'Telegram WebApp', name_en: 'Telegram WebApp', display_order: 11, is_active: true, created_at: '2026-01-01' }
  ],
  projects: [
    {
      id: 'site-001',
      slug: 'solis-restaurant-pro',
      title: 'Solis — Premium Restoran va Kafe Sayti',
      description: 'Restoranlar, kafelar va lounge-barlar uchun zamonaviy onlayn menyu, stol bron qilish tizimi va estetik dizaynga ega to\'liq tayyor web-sayt.',
      price: 1850000,
      category_slug: 'restaurant',
      developer_id: '00000000-0000-0000-0000-000000000002',
      developer_name: 'Azizbek Rahimov',
      developer_avatar: 'A',
      developer_rating: 4.95,
      developer_sales: 38,
      screenshots: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://solis-restaurant-demo.netlify.app',
      netlify_url: 'https://solis-restaurant-demo.netlify.app',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'PostgreSQL'],
      status: 'APPROVED',
      rating: 4.9,
      sales_count: 24,
      is_new: true,
      domain_price: 120000,
      created_at: '2026-02-15T00:00:00.000Z',
      updated_at: '2026-02-15T00:00:00.000Z'
    },
    {
      id: 'site-002',
      slug: 'modax-ecommerce-fashion',
      title: 'ModaX — Kiyim-Kechak va Moda Internet Do\'koni',
      description: 'Kiyim, poyabzal va aksessuarlar do\'koni uchun mukammal e-tijorat yechimi. Savat, to\'lov tizimlari va qulay filtrlar bilan.',
      price: 2400000,
      category_slug: 'shop',
      developer_id: '00000000-0000-0000-0000-000000000003',
      developer_name: 'Malika Sobirova',
      developer_avatar: 'M',
      developer_rating: 4.88,
      developer_sales: 42,
      screenshots: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://modax-store-demo.netlify.app',
      netlify_url: 'https://modax-store-demo.netlify.app',
      tech: ['Vue 3', 'TailwindCSS', 'Pinia'],
      status: 'APPROVED',
      rating: 4.8,
      sales_count: 31,
      is_new: false,
      domain_price: 120000,
      created_at: '2026-01-20T00:00:00.000Z',
      updated_at: '2026-01-20T00:00:00.000Z'
    },
    {
      id: 'site-003',
      slug: 'nexus-crm-dashboard',
      title: 'Nexus — Savdo va Mijozlarni Boshqarish CRM Paneli',
      description: 'Kichik va o\'rta bizneslar uchun sotuvlar tahlili, mijozlar bazasi va xodimlar faoliyatini nazorat qiluvchi qulay boshqaruv paneli.',
      price: 3200000,
      category_slug: 'crm',
      developer_id: '00000000-0000-0000-0000-000000000002',
      developer_name: 'Azizbek Rahimov',
      developer_avatar: 'A',
      developer_rating: 4.95,
      developer_sales: 38,
      screenshots: ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://nexus-crm-dashboard.netlify.app',
      netlify_url: 'https://nexus-crm-dashboard.netlify.app',
      tech: ['HTML5', 'CSS Grid', 'Chart.js', 'Vanilla JS'],
      status: 'APPROVED',
      rating: 5.0,
      sales_count: 19,
      is_new: true,
      domain_price: 120000,
      created_at: '2026-03-01T00:00:00.000Z',
      updated_at: '2026-03-01T00:00:00.000Z'
    },
    {
      id: 'site-004',
      slug: 'oasis-hotel-resort',
      title: 'Oasis Resort & Spa — Mehmonxona va Xonalar Bron Qilish',
      description: 'Mehmonxona, dam olish maskani va sanatoriylar uchun bron qilish kalendari bilan ta\'minlangan dizayn.',
      price: 2100000,
      category_slug: 'hotel',
      developer_id: '00000000-0000-0000-0000-000000000004',
      developer_name: 'Jasur Qodirov',
      developer_avatar: 'J',
      developer_rating: 4.75,
      developer_sales: 17,
      screenshots: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://oasis-hotel-demo.netlify.app',
      netlify_url: 'https://oasis-hotel-demo.netlify.app',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      status: 'APPROVED',
      rating: 4.7,
      sales_count: 12,
      is_new: false,
      domain_price: 120000,
      created_at: '2025-12-10T00:00:00.000Z',
      updated_at: '2025-12-10T00:00:00.000Z'
    },
    {
      id: 'site-005',
      slug: 'vertex-saas-landing',
      title: 'Vertex — Startap va Mobil Ilova Uchun Konversion Landing',
      description: 'Yuqori konversiyali landing sahifasi. FAQ, narxlar jadvali, interaktiv animatsiyalar va lead yig\'ish formasi mavjud.',
      price: 950000,
      category_slug: 'landing',
      developer_id: '00000000-0000-0000-0000-000000000003',
      developer_name: 'Malika Sobirova',
      developer_avatar: 'M',
      developer_rating: 4.88,
      developer_sales: 42,
      screenshots: ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://vertex-landing-page.netlify.app',
      netlify_url: 'https://vertex-landing-page.netlify.app',
      tech: ['HTML5', 'CSS Animation', 'JS'],
      status: 'APPROVED',
      rating: 4.9,
      sales_count: 48,
      is_new: true,
      domain_price: 120000,
      created_at: '2026-02-28T00:00:00.000Z',
      updated_at: '2026-02-28T00:00:00.000Z'
    },
    {
      id: 'site-006',
      slug: 'creator-minimal-portfolio',
      title: 'Creator — Dasturchi va Dizaynerlar Uchun Minimal Portfolio',
      description: 'Ishlaringizni eng yaxshi darajada namoyish qilish uchun toza, estetik va tez yuklanuvchi portfolio sayti.',
      price: 750000,
      category_slug: 'portfolio',
      developer_id: '00000000-0000-0000-0000-000000000004',
      developer_name: 'Jasur Qodirov',
      developer_avatar: 'J',
      developer_rating: 4.75,
      developer_sales: 17,
      screenshots: ['https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://creator-portfolio-pro.netlify.app',
      netlify_url: 'https://creator-portfolio-pro.netlify.app',
      tech: ['HTML5', 'Pure CSS', 'Vanilla JS'],
      status: 'APPROVED',
      rating: 4.8,
      sales_count: 22,
      is_new: false,
      domain_price: 120000,
      created_at: '2026-01-15T00:00:00.000Z',
      updated_at: '2026-01-15T00:00:00.000Z'
    },
    {
      id: 'site-007',
      slug: 'edulearn-academy-courses',
      title: 'EduLearn — O\'quv Markazi va Onlayn Kurslar Platformasi',
      description: 'O\'quv markazlari, repetitorlar va xususiy maktablar uchun kurslar katalogi va onlayn ro\'yxatdan o\'tish tizimi.',
      price: 1650000,
      category_slug: 'education',
      developer_id: '00000000-0000-0000-0000-000000000002',
      developer_name: 'Azizbek Rahimov',
      developer_avatar: 'A',
      developer_rating: 4.95,
      developer_sales: 38,
      screenshots: ['https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://edulearn-academy.netlify.app',
      netlify_url: 'https://edulearn-academy.netlify.app',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      status: 'APPROVED',
      rating: 4.9,
      sales_count: 15,
      is_new: true,
      domain_price: 120000,
      created_at: '2026-03-02T00:00:00.000Z',
      updated_at: '2026-03-02T00:00:00.000Z'
    },
    {
      id: 'site-008',
      slug: 'tg-fastfood-delivery-webapp',
      title: 'FastBite — Telegram WebApp Buyurtma va Yetkazish',
      description: 'Telegram bot ichida ochiluvchi qulay va tezkor menyu hamda lokatsiya orqali yetkazish tizimi.',
      price: 2100000,
      category_slug: 'telegram',
      developer_id: '00000000-0000-0000-0000-000000000003',
      developer_name: 'Malika Sobirova',
      developer_avatar: 'M',
      developer_rating: 4.88,
      developer_sales: 42,
      screenshots: ['https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=60'],
      demo_url: 'https://tg-fastfood-webapp.netlify.app',
      netlify_url: 'https://tg-fastfood-webapp.netlify.app',
      tech: ['Telegram WebApp API', 'JS', 'CSS'],
      status: 'APPROVED',
      rating: 5.0,
      sales_count: 27,
      is_new: false,
      domain_price: 120000,
      created_at: '2026-01-30T00:00:00.000Z',
      updated_at: '2026-01-30T00:00:00.000Z'
    }
  ],
  orders: [
    {
      id: 'ord-101',
      order_number: 'SH-9082',
      customer_id: '00000000-0000-0000-0000-000000000005',
      customer_name: 'Otabek Umarov',
      developer_id: '00000000-0000-0000-0000-000000000002',
      developer_name: 'Azizbek Rahimov',
      site_id: 'site-001',
      site_title: 'Solis — Premium Restoran va Kafe Sayti',
      base_price: 1850000,
      extras_price: 250000,
      domain_price: 120000,
      total: 2220000,
      commission_amount: 10000,
      developer_amount: 2210000,
      status: 'IN_PROGRESS',
      payment_method: 'click',
      payment_status: 'PAID',
      domain_name: 'solisrestaurant.uz',
      domain_status: 'CONFIGURED',
      domain_registrar: 'UZINFOCOM',
      is_paid_out: false,
      created_at: '2026-03-01T10:00:00.000Z',
      updated_at: '2026-03-01T12:00:00.000Z'
    }
  ],
  payments: [
    {
      id: 'pay-001',
      order_id: 'ord-101',
      provider: 'click',
      provider_transaction_id: 'click_tx_8899123',
      amount: 2220000,
      currency: 'UZS',
      status: 'PAID',
      created_at: '2026-03-01T10:05:00.000Z',
      completed_at: '2026-03-01T10:06:00.000Z'
    }
  ],
  transactions: [
    {
      id: 'tx-001',
      user_id: '00000000-0000-0000-0000-000000000005',
      order_id: 'ord-101',
      type: 'ORDER_PAYMENT',
      amount: 2220000,
      direction: 'IN',
      status: 'COMPLETED',
      description: 'Solis restoran sayti uchun to\'lov (Click orqali)',
      created_at: '2026-03-01T10:06:00.000Z'
    },
    {
      id: 'tx-002',
      user_id: '00000000-0000-0000-0000-000000000001',
      order_id: 'ord-101',
      type: 'COMMISSION_FEE',
      amount: 10000,
      direction: 'IN',
      status: 'COMPLETED',
      description: 'SH-9082 buyurtmasidan platforma xizmat haqi',
      created_at: '2026-03-01T10:06:00.000Z'
    }
  ],
  developer_balances: [
    {
      developer_id: '00000000-0000-0000-0000-000000000002',
      available_balance: 4500000,
      pending_balance: 2210000,
      total_withdrawn: 18500000,
      payout_card_number: '9860 1201 3344 5566',
      payout_card_holder: 'AZIZBEK RAHIMOV',
      updated_at: '2026-03-01T10:06:00.000Z'
    },
    {
      developer_id: '00000000-0000-0000-0000-000000000003',
      available_balance: 3800000,
      pending_balance: 950000,
      total_withdrawn: 14200000,
      payout_card_number: '8600 4402 1122 9988',
      payout_card_holder: 'MALIKA SOBIROVA',
      updated_at: '2026-02-28T00:00:00.000Z'
    },
    {
      developer_id: '00000000-0000-0000-0000-000000000004',
      available_balance: 2100000,
      pending_balance: 0,
      total_withdrawn: 7800000,
      payout_card_number: '9860 7701 5522 1133',
      payout_card_holder: 'JASUR QODIROV',
      updated_at: '2026-02-15T00:00:00.000Z'
    }
  ],
  payouts: [
    {
      id: 'payo-001',
      developer_id: '00000000-0000-0000-0000-000000000002',
      developer_name: 'Azizbek Rahimov',
      amount: 5000000,
      card_number: '9860 **** **** 5566',
      card_holder: 'AZIZBEK RAHIMOV',
      status: 'APPROVED',
      admin_notes: 'Kapitalbank orqali muvaffaqiyatli o\'tkazildi',
      created_at: '2026-02-20T14:00:00.000Z',
      processed_at: '2026-02-20T14:30:00.000Z'
    }
  ],
  messages: [
    {
      id: 'msg-001',
      order_id: 'ord-101',
      sender_id: '00000000-0000-0000-0000-000000000005',
      sender_name: 'Otabek Umarov',
      sender_role: 'client',
      recipient_id: '00000000-0000-0000-0000-000000000002',
      message: 'Assalomu alaykum Azizbek, loyiha uchun solisrestaurant.uz domenini ulash jarayoni qanday ketmoqda?',
      is_read: true,
      created_at: '2026-03-01T11:00:00.000Z'
    },
    {
      id: 'msg-002',
      order_id: 'ord-101',
      sender_id: '00000000-0000-0000-0000-000000000002',
      sender_name: 'Azizbek Rahimov',
      sender_role: 'developer',
      recipient_id: '00000000-0000-0000-0000-000000000005',
      message: 'Va alaykum assalom Otabek aka! DNS yozuvlarini Netlify ga ulab qo\'ydim, SSL sertifikat faollashmoqda. 1 soatda to\'liq ishga tushadi.',
      is_read: true,
      created_at: '2026-03-01T11:15:00.000Z'
    }
  ],
  notifications: [
    {
      id: 'notif-001',
      user_id: '00000000-0000-0000-0000-000000000002',
      title: 'Yangi buyurtma qabul qilindi',
      message: 'Otabek Umarov sizning "Solis" loyihangizga buyurtma berdi (SH-9082).',
      type: 'ORDER',
      reference_id: 'ord-101',
      is_read: false,
      created_at: '2026-03-01T10:05:00.000Z'
    },
    {
      id: 'notif-002',
      user_id: '00000000-0000-0000-0000-000000000001',
      title: 'Yangi to\'lov amalga oshirildi',
      message: 'SH-9082 buyurtmasi uchun 2,220,000 so\'m to\'landi. Platforma komissiyasi: 10,000 so\'m.',
      type: 'PAYMENT',
      reference_id: 'ord-101',
      is_read: false,
      created_at: '2026-03-01T10:06:00.000Z'
    }
  ],
  reviews: [
    {
      id: 'rev-001',
      project_id: 'site-001',
      order_id: 'ord-101',
      author_id: '00000000-0000-0000-0000-000000000005',
      author_name: 'Otabek Umarov',
      author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      rating: 5,
      comment: 'Ajoyib sifat! Azizbek juda tez va sifatli domen ulab berdi, restoran menyusi juda chiroyli ishlamoqda.',
      created_at: '2026-03-01T14:00:00.000Z'
    }
  ],
  complaints: []
};

// Database class managing state and disk persistence
class Database {
  private data: DatabaseSchema;
  private supabase: SupabaseClient | null = null;

  constructor() {
    this.ensureDataDir();
    this.data = this.loadData();
    this.initSupabase();
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        // Ensure all required collections exist
        return {
          ...INITIAL_DB,
          ...parsed,
          settings: { ...INITIAL_DB.settings, ...(parsed.settings || {}) }
        };
      }
    } catch (e) {
      console.warn('[SiteHub DB] Failed to parse local DB file, initializing fresh:', e);
    }
    this.saveData(INITIAL_DB);
    return JSON.parse(JSON.stringify(INITIAL_DB));
  }

  private saveData(data: DatabaseSchema) {
    try {
      this.ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('[SiteHub DB] Save error:', e);
    }
  }

  private initSupabase() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    if (url && key && url.startsWith('http')) {
      try {
        this.supabase = createClient(url, key);
        console.log('[SiteHub DB] Supabase Client initialized successfully');
      } catch (err) {
        console.warn('[SiteHub DB] Supabase init skipped:', err);
      }
    }
  }

  public getSupabase(): SupabaseClient | null {
    return this.supabase;
  }

  public read(): DatabaseSchema {
    return this.data;
  }

  public write(mutator: (draft: DatabaseSchema) => void): DatabaseSchema {
    mutator(this.data);
    this.saveData(this.data);
    return this.data;
  }
}

export const db = new Database();
