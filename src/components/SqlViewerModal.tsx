import React, { useState } from 'react';
import { X, Copy, Check, Database } from 'lucide-react';

interface SqlViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SqlViewerModal: React.FC<SqlViewerModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'schema' | 'seed'>('schema');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const schemaSql = `-- SITEHUB — SUPABASE POSTGRESQL SCHEMA
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'client',
    avatar_url TEXT,
    phone VARCHAR(50),
    rating NUMERIC(3, 2) DEFAULT 5.0,
    sales_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    icon VARCHAR(20) DEFAULT '🚀',
    name_uz VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    display_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price BIGINT NOT NULL,
    category_slug VARCHAR(100) NOT NULL,
    developer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    developer_name VARCHAR(255) NOT NULL,
    screenshots TEXT[] DEFAULT '{}',
    demo_url TEXT,
    tech_stack TEXT[] DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'APPROVED',
    rating NUMERIC(3, 2) DEFAULT 5.0,
    sales_count INTEGER DEFAULT 0,
    domain_price BIGINT DEFAULT 120000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES profiles(id),
    customer_name VARCHAR(255) NOT NULL,
    developer_id UUID NOT NULL REFERENCES profiles(id),
    developer_name VARCHAR(255) NOT NULL,
    project_id UUID NOT NULL REFERENCES projects(id),
    project_title VARCHAR(255) NOT NULL,
    base_price BIGINT NOT NULL,
    domain_price BIGINT DEFAULT 0,
    total_amount BIGINT NOT NULL,
    commission_amount BIGINT DEFAULT 10000,
    developer_amount BIGINT NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    payment_method VARCHAR(50) DEFAULT 'click',
    payment_status VARCHAR(50) DEFAULT 'PENDING',
    domain_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`;

  const seedSql = `-- SITEHUB — INITIAL SEED DATA
INSERT INTO categories (slug, icon, name_uz, name_ru, name_en, display_order) VALUES
('landing', '🚀', 'Landing Page', 'Лендинг', 'Landing Page', 1),
('shop', '🛍️', 'Internet Do''kon', 'Интернет-магазин', 'E-Commerce', 2),
('restaurant', '🍽️', 'Restoran & Kafe', 'Рестораны и Кафе', 'Restaurants', 3),
('hotel', '🏨', 'Mehmonxona & Turizm', 'Отели и Туризм', 'Hotels', 4),
('crm', '📊', 'CRM & Dashboard', 'CRM и Панели', 'CRM & Dashboard', 5)
ON CONFLICT (slug) DO NOTHING;`;

  const currentSql = activeTab === 'schema' ? schemaSql : seedSql;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Supabase PostgreSQL Fayllari</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ushbu SQL kodlarini Supabase boshqaruv panelidagi SQL Editorga joylashtiring.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('schema')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'schema'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              schema.sql
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seed')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'seed'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              seed.sql
            </button>
          </div>

          <button
            type="button"
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Nusxalandi!' : 'SQL Nusxalash'}</span>
          </button>
        </div>

        <div className="flex-1 mt-4 overflow-y-auto rounded-2xl bg-slate-950 border border-slate-800 p-4">
          <pre className="font-mono text-xs text-emerald-300 leading-relaxed whitespace-pre-wrap">
            {currentSql}
          </pre>
        </div>
      </div>
    </div>
  );
};
