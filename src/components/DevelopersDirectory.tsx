import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Lang, t } from '../utils/i18n';
import { Search, Star, Layers, ShoppingBag, ArrowRight, Code2 } from 'lucide-react';

interface DeveloperRecord extends UserProfile {
  project_count?: number;
}

interface DevelopersDirectoryProps {
  lang: Lang;
  onSelectDeveloper: (developerId: string, developerName: string) => void;
}

export const DevelopersDirectory: React.FC<DevelopersDirectoryProps> = ({
  lang,
  onSelectDeveloper
}) => {
  const [developers, setDevelopers] = useState<DeveloperRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<'rating' | 'sales' | 'projects'>('rating');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('/api/developers')
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.developers)) {
          setDevelopers(data.developers);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = developers
    .filter((dev) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        dev.full_name.toLowerCase().includes(q) ||
        (dev.bio || '').toLowerCase().includes(q) ||
        (dev.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'sales') return (b.sales_count || 0) - (a.sales_count || 0);
      if (sortBy === 'projects') return (b.project_count || 0) - (a.project_count || 0);
      return (b.rating || 0) - (a.rating || 0);
    });

  return (
    <div className="space-y-5 sm:space-y-8 py-4 sm:py-6 pb-8 sm:pb-16">
      {/* Page Header */}
      <div className="bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5 sm:mb-2">
            <Code2 className="w-4 h-4" />
            <span>SiteHub Verified Creators</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t(lang, 'devs_title')}
          </h1>
          <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-slate-600 dark:text-slate-400">
            {t(lang, 'devs_subtitle')}
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, 'devs_search')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'rating' | 'sales' | 'projects')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium focus:outline-none focus:border-indigo-500"
          >
            <option value="rating">Yuqori reyting bo‘yicha</option>
            <option value="sales">Eng ko‘p sotuv bo‘yicha</option>
            <option value="projects">Loyihalar soni bo‘yicha</option>
          </select>
        </div>
      </div>

      {/* Developers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800/50 animate-pulse border border-slate-200 dark:border-slate-800"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-slate-50 dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400">Mos dasturchilar topilmadi.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {filtered.map((dev) => (
            <div
              key={dev.id}
              className="bg-white dark:bg-[#131b2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 flex flex-col justify-between hover:border-indigo-500/50 hover:shadow-lg transition-all"
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl sitehub-gradient flex items-center justify-center text-white font-extrabold text-xl shrink-0 overflow-hidden">
                    {dev.avatar_url && !dev.avatar_url.includes('unsplash') ? (
                      <img
                        src={dev.avatar_url}
                        alt={dev.full_name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      dev.full_name.charAt(0)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {dev.full_name}
                    </h3>
                    <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {dev.rating || 5.0}
                      </span>
                      <span>·</span>
                      <span>{dev.sales_count || 0} sotuv</span>
                      <span>·</span>
                      <span>{dev.project_count || 0} sayt</span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {dev.bio || "Zamonaviy web-saytlar va biznes ilovalar ishlab chiquvchi professional mutaxassis."}
                </p>

                {dev.skills && dev.skills.length > 0 && (
                  <div className="mt-4 text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                    {dev.skills.slice(0, 4).join(' · ')}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    {dev.project_count || 0} loyiha
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" />
                    {dev.sales_count || 0} xarid
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDeveloper(dev.id, dev.full_name)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-600 text-indigo-600 dark:text-indigo-400 hover:text-white text-xs font-semibold transition-colors"
                >
                  <span>{t(lang, 'view_sites')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
