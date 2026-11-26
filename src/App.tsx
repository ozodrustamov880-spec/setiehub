import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, ProjectItem, CategoryItem, OrderItem, NotificationItem } from './types';
import { api } from './api';
import { Lang } from './utils/i18n';
import { Navbar } from './components/Navbar';
import { Marketplace } from './components/Marketplace';
import { DevelopersDirectory } from './components/DevelopersDirectory';
import { ClientDashboard } from './components/ClientDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CheckoutModal } from './components/CheckoutModal';
import { ChatDrawer } from './components/ChatDrawer';
import { ApiDocsPlayground } from './components/ApiDocsPlayground';
import { SqlViewerModal } from './components/SqlViewerModal';
import { AuthModal } from './components/AuthModal';
import { AdminPasswordModal } from './components/AdminPasswordModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('sitehub_current_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('sitehub_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('sitehub_lang');
    return saved === 'ru' || saved === 'en' ? saved : 'uz';
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sitehub_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(false);
  const [developerFilter, setDeveloperFilter] = useState<{ id: string; name: string } | null>(null);

  const [activeTab, setActiveTab] = useState<string>('marketplace');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Modals & Toast
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(() => {
    return !localStorage.getItem('sitehub_token');
  });
  const [isAdminPasswordModalOpen, setIsAdminPasswordModalOpen] = useState<boolean>(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<ProjectItem | null>(null);
  const [selectedProjectForCheckout, setSelectedProjectForCheckout] = useState<ProjectItem | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatTargetOrder, setChatTargetOrder] = useState<OrderItem | undefined>(undefined);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState<boolean>(false);

  // Apply light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('sitehub_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleChangeLang = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('sitehub_lang', newLang);
  };

  const handleToggleFavorite = (projectId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId];
      localStorage.setItem('sitehub_favorites', JSON.stringify(next));
      return next;
    });
  };

  const refreshAllData = useCallback(async () => {
    try {
      const [projRes, catRes, ordRes, notifRes] = await Promise.all([
        api.getProjects().catch(() => ({ success: false })),
        api.getCategories().catch(() => ({ success: false })),
        api.getOrders().catch(() => ({ success: false })),
        api.getNotifications().catch(() => ({ success: false }))
      ]);

      if (projRes?.success && projRes.projects) setProjects(projRes.projects);
      if (catRes?.success && catRes.categories) setCategories(catRes.categories);
      if (ordRes?.success && ordRes.orders) setOrders(ordRes.orders);
      if (notifRes?.success && notifRes.notifications) setNotifications(notifRes.notifications);
    } catch (err) {
      console.error('Data refresh error:', err);
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('sitehub_token');
    localStorage.removeItem('sitehub_current_user');
    localStorage.removeItem('sitehub_admin_unlocked');
    setCurrentUser(null);
    setIsAdminUnlocked(false);
    setActiveTab('marketplace');
    setIsAuthModalOpen(true);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('sitehub_token');
    if (token) {
      api
        .getMe()
        .then((res) => {
          if (res.success && res.user) {
            setCurrentUser(res.user);
            localStorage.setItem('sitehub_current_user', JSON.stringify(res.user));
          } else {
            handleLogout();
          }
        })
        .catch(() => {});
    }
    refreshAllData();
  }, [handleLogout, refreshAllData]);

  useEffect(() => {
    const interval = setInterval(refreshAllData, 10000);
    return () => clearInterval(interval);
  }, [currentUser, refreshAllData]);

  const handleLoginSuccess = (user: UserProfile, token: string) => {
    localStorage.setItem('sitehub_token', token);
    localStorage.setItem('sitehub_current_user', JSON.stringify(user));
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    setActiveTab('marketplace');
    refreshAllData();
  };

  const handleRequestAdminAccess = useCallback(() => {
    if (isAdminUnlocked && currentUser?.role === 'admin' && currentUser.email.toLowerCase() === 'ozodrustamov880@gmail.com') {
      setActiveTab('admin');
    } else {
      setIsAdminPasswordModalOpen(true);
    }
  }, [isAdminUnlocked, currentUser]);

  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#admin' || h === '#admen') {
        handleRequestAdminAccess();
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [handleRequestAdminAccess]);


  const unreadNotifsCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0f1e] text-slate-900 dark:text-slate-100 flex flex-col transition-colors selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onRequestAdminAccess={handleRequestAdminAccess}
        notifications={notifications}
        unreadNotifsCount={unreadNotifsCount}
        openChat={() => {
          if (!currentUser) {
            setIsAuthModalOpen(true);
            return;
          }
          setIsChatOpen(true);
        }}
        openSqlModal={() => setIsSqlModalOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        lang={lang}
        onChangeLang={handleChangeLang}
        favoritesCount={favorites.length}
        onOpenFavorites={() => {
          setShowFavoritesOnly((prev) => !prev);
          setActiveTab('marketplace');
        }}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8">
        {activeTab === 'marketplace' && (
          <Marketplace
            projects={projects}
            categories={categories}
            onSelectProject={(proj) => setSelectedProjectForDetail(proj)}
            onBuyProject={(proj) => {
              if (!currentUser) {
                setIsAuthModalOpen(true);
                return;
              }
              setSelectedProjectForCheckout(proj);
            }}
            onBrowseDevelopers={() => setActiveTab('developers')}
            lang={lang}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            showFavoritesOnly={showFavoritesOnly}
            onToggleFavoritesOnly={setShowFavoritesOnly}
            developerFilter={developerFilter}
            onClearDeveloperFilter={() => setDeveloperFilter(null)}
            onSecretAdminSearch={handleRequestAdminAccess}
          />
        )}

        {activeTab === 'developers' && (
          <DevelopersDirectory
            lang={lang}
            onSelectDeveloper={(devId, devName) => {
              setDeveloperFilter({ id: devId, name: devName });
              setActiveTab('marketplace');
            }}
          />
        )}

        {activeTab === 'orders' && currentUser && (
          <ClientDashboard
            currentUser={currentUser}
            orders={orders}
            onRefreshOrders={refreshAllData}
            onOpenChat={(ord) => {
              setChatTargetOrder(ord);
              setIsChatOpen(true);
            }}
          />
        )}

        {activeTab === 'admin' && currentUser && (
          <AdminDashboard
            currentUser={currentUser}
            projects={projects}
            orders={orders}
            onRefreshData={refreshAllData}
          />
        )}

        {activeTab === 'api-docs' && <ApiDocsPlayground />}
      </main>

      {/* Modals & Drawers */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        isMandatory={!currentUser}
      />

      <AdminPasswordModal
        isOpen={isAdminPasswordModalOpen}
        onClose={() => setIsAdminPasswordModalOpen(false)}
        onSuccess={(adminUser, token) => {
          localStorage.setItem('sitehub_token', token);
          localStorage.setItem('sitehub_current_user', JSON.stringify(adminUser));
          setCurrentUser(adminUser);
          setIsAdminUnlocked(true);
          setIsAdminPasswordModalOpen(false);
          setActiveTab('admin');
          refreshAllData();
        }}
      />

      <ProjectDetailModal
        project={selectedProjectForDetail}
        onClose={() => setSelectedProjectForDetail(null)}
        onBuy={(proj) => {
          if (!currentUser) {
            setSelectedProjectForDetail(null);
            setIsAuthModalOpen(true);
            return;
          }
          setSelectedProjectForCheckout(proj);
        }}
      />

      <CheckoutModal
        project={selectedProjectForCheckout}
        onClose={() => setSelectedProjectForCheckout(null)}
        onSuccess={() => {
          refreshAllData();
          setActiveTab('orders');
        }}
      />

      {currentUser && (
        <ChatDrawer
          isOpen={isChatOpen}
          onClose={() => {
            setIsChatOpen(false);
            setChatTargetOrder(undefined);
          }}
          currentUser={currentUser}
          initialRecipientId={
            chatTargetOrder
              ? currentUser.role === 'developer'
                ? chatTargetOrder.customer_id
                : chatTargetOrder.developer_id
              : undefined
          }
          initialOrderId={chatTargetOrder?.id}
        />
      )}

      <SqlViewerModal isOpen={isSqlModalOpen} onClose={() => setIsSqlModalOpen(false)} />

      {/* Clean SiteHub Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] pt-10 pb-24 md:py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl sitehub-logo-badge flex items-center justify-center font-extrabold text-sm text-white">
                  S
                </div>
                <span className="font-extrabold text-lg text-slate-900 dark:text-white">
                  Site<span className="text-indigo-600 dark:text-indigo-400">Hub</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                O'zbekistondagi tayyor web-saytlar, CRM tizimlar va biznes yechimlar marketplace platformasi.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">Platforma</h4>
              <button
                type="button"
                onClick={() => setActiveTab('marketplace')}
                className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Marketplace
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('developers')}
                className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Dasturchilar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    setIsAuthModalOpen(true);
                    return;
                  }
                  setActiveTab('orders');
                }}
                className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Buyurtmalar
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">Dasturchi Vositalari</h4>
              <button
                type="button"
                onClick={() => setActiveTab('api-docs')}
                className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                REST API Playground
              </button>
              <button
                type="button"
                onClick={() => setIsSqlModalOpen(true)}
                className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Supabase PostgreSQL Schema
              </button>
              <a
                href="https://sitehubozodbek.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Netlify Frontend
              </a>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">Bog'lanish</h4>
              <p className="text-slate-600 dark:text-slate-400 font-mono">support@sitehub.uz</p>
              <p className="text-slate-600 dark:text-slate-400">Toshkent, O'zbekiston</p>
              <p className="text-slate-500 dark:text-slate-500">Click · Payme · Visa · .UZ Domen</p>
              <a
                href="#admin"
                tabIndex={-1}
                aria-hidden="true"
                onClick={(e) => {
                  e.preventDefault();
                  handleRequestAdminAccess();
                }}
                className="sr-only"
              >
                admen
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div>© 2026 SiteHub. Barcha huquqlar himoyalangan.</div>
            <div>O'zbekiston №1 Tayyor Web-Saytlar Bozori</div>
          </div>
        </div>
      </footer>

      {/* Uzum Market style Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        favoritesCount={favorites.length}
        showFavoritesOnly={showFavoritesOnly}
        onOpenFavorites={() => {
          setShowFavoritesOnly((prev) => !prev);
          setActiveTab('marketplace');
        }}
        onOpenChat={() => {
          if (!currentUser) {
            setIsAuthModalOpen(true);
            return;
          }
          setIsChatOpen(true);
        }}
        lang={lang}
      />
    </div>
  );
}
