export interface UserProfile {
  id: string;
  email: string;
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
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  category_slug: string;
  developer_id: string;
  developer_name: string;
  developer_avatar?: string;
  developer_rating: number;
  developer_sales: number;
  screenshots: string[];
  demo_url?: string;
  netlify_url?: string;
  tech: string[];
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DRAFT';
  rating: number;
  sales_count: number;
  is_new: boolean;
  domain_price: number;
  created_at: string;
}

export interface OrderItem {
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
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  reference_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface MessageItem {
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

export interface CategoryItem {
  id: string;
  slug: string;
  icon: string;
  name_uz: string;
  name_ru: string;
  name_en: string;
}
