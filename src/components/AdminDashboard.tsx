import React, { useState, useEffect } from 'react';
import { ProjectItem, OrderItem, UserProfile } from '../types';
import { api } from '../api';
import { getProjectImage } from '../utils/projectImages';
import {
  Users,
  Layers,
  DollarSign,
  TrendingUp,
  Check,
  XCircle,
  Ban,
  RefreshCw,
  X
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: UserProfile;
  projects: ProjectItem[];
  orders: OrderItem[];
  onRefreshData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  projects,
  onRefreshData
}) => {
  const [adminStats, setAdminStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [payoutsList, setPayoutsList] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({
    commission_type: 'fixed',
    commission_amount: 10000,
    platform_card: '8600 4501 2289 7712'
  });
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'payouts' | 'settings'>('overview');
  const [actionMsg, setActionMsg] = useState<string>('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('');
  const [confirmPayoutId, setConfirmPayoutId] = useState<string | null>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [statsRes, usersRes, payoutsRes, setRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminPayouts(),
        api.getSettings()
      ]);

      if (statsRes.success) setAdminStats(statsRes.stats);
      if (usersRes.success) setUsersList(usersRes.users);
      if (payoutsRes.success) setPayoutsList(payoutsRes.payouts);
      if (setRes.success) setSettings(setRes.settings);
    } catch (err) {
      console.error('Admin data load failed:', err);
    }
  };

  const handleApproveProject = async (id: string) => {
    try {
      await api.setAdminProjectStatus(id, 'APPROVED');
      setActionMsg('Loyiha tasdiqlandi va marketplacega chiqarildi.');
      onRefreshData();
      loadAdminData();
    } catch (err: any) {
      setActionMsg(err.message || 'Xatolik');
    }
  };

  const handleRejectProject = async (id: string) => {
    try {
      await api.setAdminProjectStatus(id, 'REJECTED', rejectReason || 'Talablarga javob bermaydi');
      setRejectingId(null);
      setRejectReason('');
      setActionMsg('Loyiha rad etildi.');
      onRefreshData();
      loadAdminData();
    } catch (err: any) {
      setActionMsg(err.message || 'Xatolik');
    }
  };

  const handleToggleUserStatus = async (userId: string, currentActive: boolean) => {
    try {
      await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sitehub_token')}`
        },
        body: JSON.stringify({ is_active: !currentActive })
      });
      loadAdminData();
    } catch (err: any) {
      setActionMsg(err.message || 'Xatolik');
    }
  };

  const handleApprovePayout = async (payoutId: string) => {
    try {
      await api.approvePayout(payoutId);
      setConfirmPayoutId(null);
      setActionMsg("Pul o'tkazmasi tasdiqlandi va dasturchiga xabarnoma yuborildi.");
      loadAdminData();
    } catch (err: any) {
      setActionMsg(err.message || 'Xatolik');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sitehub_token')}`
        },
        body: JSON.stringify(settings)
      });
      setActionMsg('Platforma komissiyasi va sozlamalari yangilandi!');
    } catch (err: any) {
      setActionMsg(err.message || 'Xatolik');
    }
  };

  return (
    <div className="space-y-6 py-6 pb-16">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#131b2e] border border-amber-300 dark:border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            👑 Super Admin Boshqaruv Markazi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Faqat bosh administrator (<strong className="text-amber-600 dark:text-amber-400">ozodrustamov880@gmail.com</strong>) uchun himoyalangan tizim.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAdminData}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Yangilash</span>
        </button>
      </div>

      {actionMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between">
          <span>{actionMsg}</span>
          <button type="button" onClick={() => setActionMsg('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Umumiy Aylanma</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {(adminStats?.totalRevenue || 0).toLocaleString('uz-UZ')} so'm
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Tasdiqlangan to'lovlar</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Platforma Sof Daromadi</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-2 font-mono">
            {(adminStats?.totalCommission || 0).toLocaleString('uz-UZ')} so'm
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Komissiya: {settings?.commission_amount?.toLocaleString('uz-UZ')}{' '}
            {settings?.commission_type === 'percentage' ? '%' : "so'm"}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Foydalanuvchilar</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {adminStats?.totalUsers || usersList.length} ta
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {adminStats?.developersCount || 0} dasturchi · {adminStats?.clientsCount || 0} mijoz
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Barcha Loyihalar</span>
            <Layers className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
            {projects.length} ta
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
            {adminStats?.approvedProjects || projects.length} tasdiqlangan
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: `Loyihalar Moderatsiyasi (${projects.length})` },
          { id: 'users', label: `Foydalanuvchilar (${usersList.length})` },
          { id: 'payouts', label: `Pul Yechish So'rovlari (${payoutsList.length})` },
          { id: 'settings', label: 'Komissiya & Sozlamalar' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Projects Moderation */}
      {activeTab === 'overview' && (
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={getProjectImage(p.id, p.category_slug, p.screenshots)}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 object-cover rounded-xl bg-slate-100 dark:bg-slate-900 shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">{p.title}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          p.status === 'APPROVED'
                            ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      Muallif: <strong className="text-slate-700 dark:text-slate-300">{p.developer_name}</strong> ·{' '}
                      <strong className="text-indigo-600 dark:text-indigo-400 font-mono">
                        {p.price.toLocaleString('uz-UZ')} so'm
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {p.status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => handleApproveProject(p.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Tasdiqlash</span>
                    </button>
                  )}
                  {p.status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => setRejectingId(rejectingId === p.id ? null : p.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-200 dark:border-rose-500/30"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Rad etish</span>
                    </button>
                  )}
                </div>
              </div>

              {rejectingId === p.id && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Rad etish sababini kiriting..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRejectProject(p.id)}
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    Rad etishni tasdiqlash
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Users */}
      {activeTab === 'users' && (
        <div className="space-y-3">
          {usersList.map((u) => (
            <div
              key={u.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">{u.full_name}</span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold">
                    {u.role}
                  </span>
                  {!u.is_active && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold">
                      BLOKLANGAN
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">{u.email}</div>
              </div>

              <button
                type="button"
                onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 self-start sm:self-auto ${
                  u.is_active
                    ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400'
                    : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                <span>{u.is_active ? 'Bloklash' : 'Faollashtirish'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Payouts */}
      {activeTab === 'payouts' && (
        <div className="space-y-3">
          {payoutsList.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-xs">
              Hozircha yangi pul yechish so'rovlari yo'q.
            </div>
          ) : (
            payoutsList.map((payo) => (
              <div
                key={payo.id}
                className="p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{payo.developer_name}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                        payo.status === 'APPROVED'
                          ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {payo.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    Summa:{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400 font-mono text-sm">
                      {payo.amount.toLocaleString('uz-UZ')} so'm
                    </strong>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-mono mt-0.5">
                    Karta: {payo.card_number} ({payo.card_holder})
                  </div>
                </div>

                {payo.status === 'PENDING' &&
                  (confirmPayoutId === payo.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleApprovePayout(payo.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                      >
                        Tasdiqlayman
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmPayoutId(null)}
                        className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs"
                      >
                        Bekor
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmPayoutId(payo.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm"
                    >
                      O'tkazmani Tasdiqlash
                    </button>
                  ))}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Settings */}
      {activeTab === 'settings' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 max-w-xl">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Platforma Komissiyasi va Rekvizitlari</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Har bir buyurtmadan olinadigan komissiya miqdori va to'lov rekvizitlarini sozlang.
          </p>

          <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Komissiya turi:
              </label>
              <select
                value={settings?.commission_type || 'fixed'}
                onChange={(e) => setSettings({ ...settings, commission_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none"
              >
                <option value="fixed">Fiksirlangan summa (Masalan: 10,000 so'm)</option>
                <option value="percentage">Foiz (%) bo'yicha</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Komissiya miqdori ({settings?.commission_type === 'percentage' ? '%' : 'UZS'}):
              </label>
              <input
                type="number"
                value={settings?.commission_amount || 10000}
                onChange={(e) => setSettings({ ...settings, commission_amount: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Platforma qabul qiluvchi kartasi:
              </label>
              <input
                type="text"
                value={settings?.platform_card || ''}
                onChange={(e) => setSettings({ ...settings, platform_card: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all"
              >
                Sozlamalarni Saqlash
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
