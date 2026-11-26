import React, { useState, useEffect } from 'react';
import { ProjectItem, OrderItem, CategoryItem, UserProfile } from '../types';
import { api } from '../api';
import { getProjectImage } from '../utils/projectImages';
import {
  Plus,
  DollarSign,
  Package,
  Layers,
  Trash2,
  ExternalLink,
  Clock,
  ArrowUpRight,
  Loader2,
  X
} from 'lucide-react';

interface DeveloperDashboardProps {
  currentUser: UserProfile;
  projects: ProjectItem[];
  categories: CategoryItem[];
  orders: OrderItem[];
  onRefreshData: () => void;
  onOpenChatWithCustomer: (order: OrderItem) => void;
}

export const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({
  currentUser,
  projects,
  categories,
  orders,
  onRefreshData,
  onOpenChatWithCustomer
}) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'orders'>('projects');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('1500000');
  const [categorySlug, setCategorySlug] = useState('landing');
  const [demoUrl, setDemoUrl] = useState('');
  const [techInput, setTechInput] = useState('React, TailwindCSS, Express');
  const [imageUrl, setImageUrl] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Balance & Payout
  const [availableBalance, setAvailableBalance] = useState<number>(4500000);
  const [pendingBalance, setPendingBalance] = useState<number>(2210000);
  const [withdrawAmount, setWithdrawAmount] = useState('500000');
  const [withdrawCard, setWithdrawCard] = useState('8600 1234 5678 9900');
  const [withdrawHolder, setWithdrawHolder] = useState(currentUser.full_name.toUpperCase());
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawMsg, setWithdrawMsg] = useState('');

  const myProjects = projects.filter(
    (p) => p.developer_id === currentUser.id || currentUser.role === 'admin'
  );
  const myOrders = orders.filter(
    (o) => o.developer_id === currentUser.id || currentUser.role === 'admin'
  );

  useEffect(() => {
    api
      .getDeveloperBalance(currentUser.id)
      .then((res) => {
        if (res.success && res.balance) {
          setAvailableBalance(res.balance.available_balance || 0);
          setPendingBalance(res.balance.pending_balance || 0);
        }
      })
      .catch(() => {});
  }, [currentUser.id]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      setFormError('');

      const techArray = techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const screenshots = imageUrl.trim() ? [imageUrl.trim()] : [];

      const res = await api.createProject({
        title,
        description,
        price: Number(price),
        category_slug: categorySlug,
        demo_url: demoUrl,
        netlify_url: demoUrl,
        screenshots,
        tech: techArray
      });

      if (!res.success) {
        throw new Error(res.error || 'Loyiha yaratishda xatolik');
      }

      setShowAddModal(false);
      setTitle('');
      setDescription('');
      setDemoUrl('');
      setImageUrl('');
      setStatusMessage("Yangi sayt muvaffaqiyatli qo'shildi va katalogda ko'rinmoqda.");
      onRefreshData();
    } catch (err: any) {
      setFormError(err.message || 'Xatolik yuz berdi');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await api.deleteProject(id);
      setConfirmDeleteId(null);
      setStatusMessage("Loyiha o'chirildi.");
      onRefreshData();
    } catch (err: any) {
      setStatusMessage(err.message || 'Xatolik');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setStatusMessage(`Buyurtma holati ${newStatus} ga yangilandi.`);
      onRefreshData();
    } catch (err: any) {
      setStatusMessage(err.message || 'Xatolik');
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setWithdrawLoading(true);
      setWithdrawMsg('');

      const res = await api.requestPayout({
        amount: Number(withdrawAmount),
        card_number: withdrawCard,
        card_holder: withdrawHolder
      });

      if (!res.success) {
        throw new Error(res.error || 'Pul yechishda xatolik');
      }

      setWithdrawMsg("So'rov ma'muriyatga yuborildi! Tez orada karta hisobingizga o'tkaziladi.");
      setAvailableBalance((prev) => Math.max(0, prev - Number(withdrawAmount)));
      setTimeout(() => setShowWithdrawModal(false), 1800);
    } catch (err: any) {
      setWithdrawMsg(`Xatolik: ${err.message}`);
    } finally {
      setWithdrawLoading(false);
    }
  };

  return (
    <div className="space-y-6 py-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Dasturchi Boshqaruv Portali
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Saytlaringizni boshqaring, mijoz buyurtmalarini nazorat qiling va daromadingizni oling.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl sitehub-gradient text-white font-semibold text-xs shadow-md transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Yangi Sayt Joylashtirish</span>
        </button>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs flex items-center justify-between">
          <span>{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage('')} className="font-bold ml-2">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Mavjud Balans</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {availableBalance.toLocaleString('uz-UZ')} so'm
          </div>
          <button
            type="button"
            onClick={() => setShowWithdrawModal(true)}
            className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>Kartaga yechib olish</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Kutilayotgan Daromad</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {pendingBalance.toLocaleString('uz-UZ')} so'm
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-3">
            Buyurtma topshirilgach mavjud bo'ladi
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Faol Loyihalarim</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {myProjects.length} ta
          </div>
          <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-3">Sotuvga tayyor web-saytlar</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Kelgan Buyurtmalar</span>
            <Package className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {myOrders.length} ta
          </div>
          <div className="text-[11px] text-sky-600 dark:text-sky-400 mt-3">Mijozlardan kelgan xaridlar</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('projects')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'projects'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Mening Loyihalarim ({myProjects.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'orders'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Kelgan Buyurtmalar ({myOrders.length})
        </button>
      </div>

      {/* Projects List */}
      {activeTab === 'projects' && (
        <div>
          {myProjects.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-[#131b2e] rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Hozircha birorta ham loyiha joylashtirmagansiz.
              </p>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="mt-3 px-4 py-2 text-xs font-semibold sitehub-gradient text-white rounded-xl"
              >
                Birinchi loyihani yuklash
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myProjects.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#131b2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 mb-3">
                      <img
                        src={getProjectImage(p.id, p.category_slug, p.screenshots)}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          p.status === 'APPROVED'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400 mb-0.5">
                      {p.category_slug}
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1">{p.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{p.description}</p>
                    <div className="mt-2 text-sm font-extrabold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
                      {p.price.toLocaleString('uz-UZ')} so'm
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    {p.demo_url ? (
                      <a
                        href={p.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
                      >
                        <span>Demo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">Demo yo'q</span>
                    )}

                    {confirmDeleteId === p.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(p.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                        >
                          Tasdiqlash
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px]"
                        >
                          Bekor
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="O'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Orders Management */}
      {activeTab === 'orders' && (
        <div className="space-y-3">
          {myOrders.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-[#131b2e] rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm">
              Sizga hali buyurtmalar kelib tushmagan.
            </div>
          ) : (
            myOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{ord.order_number}</span>
                    <span className="text-slate-400">·</span>
                    <span
                      className={`font-bold ${
                        ord.status === 'DELIVERED' || ord.status === 'COMPLETED'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {ord.status}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white">{ord.site_title}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Mijoz: <span className="font-semibold">{ord.customer_name}</span>
                    {ord.domain_name && (
                      <span className="ml-2 text-indigo-600 dark:text-indigo-400 font-mono">({ord.domain_name})</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Daromadingiz:{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                      {ord.developer_amount.toLocaleString('uz-UZ')} so'm
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenChatWithCustomer(ord)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Mijoz bilan yozishish
                  </button>

                  <select
                    value={ord.status}
                    onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="ACCEPTED">ACCEPTED (Qabul qilindi)</option>
                    <option value="IN_PROGRESS">IN_PROGRESS (Jarayonda)</option>
                    <option value="COMPLETED">COMPLETED (Bajarildi)</option>
                    <option value="DELIVERED">DELIVERED (Topshirildi)</option>
                    <option value="CANCELLED">CANCELLED (Bekor qilish)</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* MODAL: Add Project */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Yangi Web-Sayt Joylashtirish</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Tayyor saytingiz ma'lumotlarini kiriting va platformaga sotuvga chiqaring.
            </p>

            {formError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs border border-rose-200 dark:border-rose-500/30">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Sayt Nomi:
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masalan: Solis — Restoran va Kafe Sayti"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kategoriya:
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name_uz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Narx (UZS):
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="1500000"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tavsif:</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Sayt qanday imkoniyatlarga ega, kimlar uchun mo'ljallangan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jonli Demo Havolasi:
                </label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://mysite-demo.netlify.app"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Skrinshot Rasm URL (ixtiyoriy — bo'sh qoldirsangiz avtomatik rasm qo'yiladi):
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/preview.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Texnologiyalar (vergul bilan):
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="React, TypeScript, TailwindCSS"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 rounded-xl sitehub-gradient text-white text-xs font-bold shadow-md flex items-center gap-2"
                >
                  {formLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Joylashtirish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Withdraw */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Pul Yechib Olish</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Mavjud balans:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                {availableBalance.toLocaleString('uz-UZ')} so'm
              </strong>
            </p>

            {withdrawMsg && (
              <div className="mt-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs border border-indigo-200 dark:border-indigo-500/30">
                {withdrawMsg}
              </div>
            )}

            <form onSubmit={handleWithdraw} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Yechish summasi (UZS):
                </label>
                <input
                  type="number"
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Karta raqami (UZCARD / HUMO / VISA):
                </label>
                <input
                  type="text"
                  required
                  value={withdrawCard}
                  onChange={(e) => setWithdrawCard(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Karta egasi:
                </label>
                <input
                  type="text"
                  required
                  value={withdrawHolder}
                  onChange={(e) => setWithdrawHolder(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white uppercase text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Yopish
                </button>
                <button
                  type="submit"
                  disabled={withdrawLoading}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                >
                  {withdrawLoading ? 'Yuborilmoqda...' : "So'rov Yuborish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
