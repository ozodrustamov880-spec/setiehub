import React from 'react';
import { Home, Users, Heart, ShoppingBag, User } from 'lucide-react';
import { UserProfile } from '../types';
import { Lang, t } from '../utils/i18n';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  favoritesCount: number;
  showFavoritesOnly: boolean;
  onOpenFavorites: () => void;
  onOpenChat: () => void;
  lang: Lang;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  favoritesCount,
  showFavoritesOnly,
  onOpenFavorites,
  lang
}) => {
  const isHome = activeTab === 'marketplace' && !showFavoritesOnly;
  const isFav = activeTab === 'marketplace' && showFavoritesOnly;

  const itemClass = (active: boolean) =>
    `flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition-colors ${
      active
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-slate-500 dark:text-slate-400'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-center justify-around h-14">
        <button
          type="button"
          onClick={() => {
            if (showFavoritesOnly) onOpenFavorites();
            setActiveTab('marketplace');
          }}
          className={itemClass(isHome)}
        >
          <Home className={`w-5 h-5 ${isHome ? 'stroke-[2.4]' : ''}`} />
          <span>{t(lang, 'nav_marketplace')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('developers')}
          className={itemClass(activeTab === 'developers')}
        >
          <Users className={`w-5 h-5 ${activeTab === 'developers' ? 'stroke-[2.4]' : ''}`} />
          <span>{t(lang, 'nav_developers')}</span>
        </button>

        <button
          type="button"
          onClick={onOpenFavorites}
          className={`relative ${itemClass(isFav)}`}
        >
          <div className="relative">
            <Heart className={`w-5 h-5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {favoritesCount}
              </span>
            )}
          </div>
          <span>{t(lang, 'favorites_only')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!currentUser) onOpenAuth();
            else setActiveTab('orders');
          }}
          className={itemClass(activeTab === 'orders')}
        >
          <ShoppingBag className={`w-5 h-5 ${activeTab === 'orders' ? 'stroke-[2.4]' : ''}`} />
          <span>{t(lang, 'nav_orders')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!currentUser) onOpenAuth();
            else setActiveTab('orders');
          }}
          className={itemClass(false)}
        >
          <User className="w-5 h-5" />
          <span className="max-w-[64px] truncate">
            {currentUser ? currentUser.full_name.split(' ')[0] : t(lang, 'nav_login')}
          </span>
        </button>
      </div>
    </nav>
  );
};
