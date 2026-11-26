import React, { useState } from 'react';
import { UserProfile, NotificationItem } from '../types';
import { Lang, t } from '../utils/i18n';
import {
  Bell,
  MessageSquare,
  ChevronDown,
  LogOut,
  LogIn,
  Sun,
  Moon,
  Heart,
  UserCheck,
  Terminal,
  Database
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  onRequestAdminAccess: () => void;
  notifications: NotificationItem[];
  unreadNotifsCount: number;
  openChat: () => void;
  openSqlModal: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onOpenAuth,
  onRequestAdminAccess,
  notifications,
  unreadNotifsCount,
  openChat,
  openSqlModal,
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  favoritesCount,
  onOpenFavorites
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const navLinkClass = (isActive: boolean) =>
    `px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0a0f1e]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-[72px] gap-2 sm:gap-4">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('marketplace')}
            className="flex items-center gap-2 shrink-0 text-left focus:outline-none"
          >
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl sitehub-logo-badge flex items-center justify-center font-extrabold text-base md:text-lg text-white">
              S
            </div>
            <span className="font-extrabold text-lg md:text-xl tracking-tight text-slate-900 dark:text-white">
              Site<span className="text-indigo-600 dark:text-indigo-400">Hub</span>
            </span>
          </button>

          {/* Zone 2: Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('marketplace')}
              className={navLinkClass(activeTab === 'marketplace')}
            >
              {t(lang, 'nav_marketplace')}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('developers')}
              className={navLinkClass(activeTab === 'developers')}
            >
              {t(lang, 'nav_developers')}
            </button>

            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  onOpenAuth();
                  return;
                }
                setActiveTab('orders');
              }}
              className={navLinkClass(activeTab === 'orders')}
            >
              {t(lang, 'nav_orders')}
            </button>

            <a
              href="#admin"
              tabIndex={-1}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                onRequestAdminAccess();
              }}
              className="sr-only"
            >
              admen
            </a>
          </nav>

          {/* Zone 3: Action Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher */}
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as Lang)}
              className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="uz">UZ</option>
              <option value="ru">RU</option>
              <option value="en">EN</option>
            </select>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Favorites (Desktop only, mobile uses Bottom Nav) */}
            <button
              type="button"
              onClick={onOpenFavorites}
              title={t(lang, 'favorites_only')}
              className="hidden md:flex relative w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors"
            >
              <Heart className={`w-4 h-4 ${favoritesCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {favoritesCount}
                </span>
              )}
            </button>

            {/* Chat */}
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  onOpenAuth();
                  return;
                }
                openChat();
              }}
              title="Chat"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifMenu(!showNotifMenu);
                  setShowUserMenu(false);
                }}
                title="Bildirishnomalar"
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 sm:w-96 bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">Bildirishnomalar</span>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold tabular-nums">
                      {notifications.length} ta
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                        Yangi bildirishnomalar yo'q
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs ${
                            n.is_read
                              ? 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400'
                              : 'bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-500/30 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <div className="font-semibold text-indigo-700 dark:text-indigo-300">{n.title}</div>
                          <div className="mt-0.5 text-slate-600 dark:text-slate-300">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Menu or Login CTA */}
            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifMenu(false);
                  }}
                  className="flex items-center gap-1.5 h-8 sm:h-9 pl-1 pr-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg sitehub-gradient flex items-center justify-center text-xs font-bold text-white uppercase overflow-hidden">
                    {currentUser.avatar_url ? (
                      <img
                        src={currentUser.avatar_url}
                        alt={currentUser.full_name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      currentUser.full_name.charAt(0)
                    )}
                  </div>
                  <span className="hidden md:inline text-xs font-semibold text-slate-900 dark:text-white max-w-[110px] truncate">
                    {currentUser.full_name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-3 z-50 space-y-2">
                    <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="truncate">{currentUser.full_name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate mt-0.5">
                        {currentUser.email}
                      </div>
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1 uppercase">
                        {currentUser.role === 'admin' ? 'hisob' : currentUser.role}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        setActiveTab('api-docs');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Terminal className="w-4 h-4 text-indigo-500" />
                      <span>API Playground</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        openSqlModal();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Database className="w-4 h-4 text-emerald-500" />
                      <span>Supabase SQL Schema</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Tizimdan Chiqish</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 h-8 sm:h-9 px-3 sm:px-4 rounded-xl sitehub-gradient text-white font-semibold text-xs shadow-sm transition-all whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t(lang, 'nav_login')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
