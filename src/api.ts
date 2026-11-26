// SiteHub Frontend Client API Service

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('sitehub_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async updateProfile(data: any) {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Projects / Sites
  async getProjects(params?: { category?: string; search?: string; sort?: string; developer_id?: string; status?: string }) {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.sort) query.set('sort', params.sort);
    if (params?.developer_id) query.set('developer_id', params.developer_id);
    if (params?.status) query.set('status', params.status);

    const res = await fetch(`${API_BASE}/projects?${query.toString()}`);
    return res.json();
  },

  async getProject(id: string) {
    const res = await fetch(`${API_BASE}/projects/${id}`);
    return res.json();
  },

  async createProject(data: any) {
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateProject(id: string, data: any) {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteProject(id: string) {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  // Categories
  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  // Orders
  async getOrders(params?: { status?: string; role?: string }) {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.role) query.set('role', params.role);

    const res = await fetch(`${API_BASE}/orders?${query.toString()}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async createOrder(data: { site_id: string; payment_method: string; domain_name?: string; customer_note?: string }) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateOrderStatus(id: string, status: string) {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Payments
  async createPayment(order_id: string, provider: string) {
    const res = await fetch(`${API_BASE}/payments/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ order_id, provider })
    });
    return res.json();
  },

  async verifyPayment(order_id: string, provider: string) {
    const res = await fetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ order_id, provider })
    });
    return res.json();
  },

  // Developer Balance & Payout
  async getDeveloperBalance(devId: string) {
    const res = await fetch(`${API_BASE}/developers/${devId}/balance`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async requestPayout(data: { amount: number; card_number: string; card_holder: string }) {
    const res = await fetch(`${API_BASE}/developers/payout-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Messages
  async getMessages(order_id?: string, recipient_id?: string) {
    const query = new URLSearchParams();
    if (order_id) query.set('order_id', order_id);
    if (recipient_id) query.set('recipient_id', recipient_id);

    const res = await fetch(`${API_BASE}/messages?${query.toString()}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async sendMessage(data: { recipient_id: string; order_id?: string; message: string }) {
    const res = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Notifications
  async getNotifications() {
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async markNotificationRead(id: string) {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  // Admin
  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async getAdminUsers() {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async setAdminProjectStatus(id: string, status: string, rejection_reason?: string) {
    const res = await fetch(`${API_BASE}/admin/projects/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status, rejection_reason })
    });
    return res.json();
  },

  async getAdminPayouts() {
    const res = await fetch(`${API_BASE}/admin/payouts`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async approvePayout(id: string) {
    const res = await fetch(`${API_BASE}/admin/payouts/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({})
    });
    return res.json();
  },

  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
  },

  async updateSettings(data: any) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Health
  async checkHealth() {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  }
};
