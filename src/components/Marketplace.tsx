import React, { useState, useRef } from 'react';
import { ProjectItem, CategoryItem } from '../types';
import { getProjectImage } from '../utils/projectImages';
import { Lang, t } from '../utils/i18n';
import {
  Search,
  Star,
  ExternalLink,
  ShoppingCart,
  Eye,
  Heart,
  Zap,
  ShieldCheck,
  Headphones,
  Globe2,
  ArrowRight,
  X
} from 'lucide-react';

interface MarketplaceProps {
  projects: ProjectItem[];
  categories: CategoryItem[];
  onSelectProject: (project: ProjectItem) => void;
  onBuyProject: (project: ProjectItem) => void;
  onBrowseDevelopers: () => void;
  lang: Lang;
  favorites: string[];
  onToggleFavorite: (projectId: string) => void;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: (val: boolean) => void;
  developerFilter: { id: string; name: string } | null;
  onClearDeveloperFilter: () => void;
  onSecretAdminSearch: () => void;
}

export const Marketplace: React.FC<MarketplaceProps> = ({
  projects,
  categories,
  onSelectProject,
  onBuyProject,
  onBrowseDevelopers,
  lang,
  favorites,
  onToggleFavorite,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  developerFilter,
  onClearDeveloperFilter,
  onSecretAdminSearch
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('newest');
  const catalogRef = useRef<HTMLDivElement>(null);

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getCategoryName = (cat: CategoryItem) => {
    if (lang === 'ru') return cat.name_ru;
    if (lang === 'en') return cat.name_en;
    return cat.name_uz;
  };

  const filteredProjects = projects.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.category_slug === selectedCategory;
    const matchesDev = !developerFilter || p.developer_id === developerFilter.id;
    const matchesFav = !showFavoritesOnly || favorites.includes(p.id);
    const matchesSearch =
      !searchQuery.trim() ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.developer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tech.some((tech) => tech.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesDev && matchesFav && matchesSearch;
  });

  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (sortOption === 'price_asc') return a.price - b.price;
    if (sortOption === 'price_desc') return b.price - a.price;
    if (sortOption === 'rating') return b.rating - a.rating;
    if (sortOption === 'sales') return b.sales_count - a.sales_count;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const formatPrice = (amount: number) => `${amount.toLocaleString('uz-UZ')} so'm`;

  const quickTags = ['restoran', 'shop', 'crm', 'landing', 'hotel'];

  return (
    <div className="space-y-8 sm:space-y-16 pb-12 sm:pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-5 pb-3 sm:pt-14 sm:pb-12 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-56 sm:h-72 max-w-3xl rounded-full bg-gradient-to-tr from-indigo-500/15 via-purple-500/15 to-pink-500/15 blur-3xl dark:from-indigo-500/20 dark:via-purple-500/15 dark:to-pink-500/15"
        />

        <div className="relative z-10 max-w-3xl mx-auto px-1 sm:px-2">
          <div className="text-[11px] sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 tracking-wide uppercase">
            {t(lang, 'hero_badge')}
          </div>

          <h1 className="mt-2 sm:mt-3 text-2xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            {t(lang, 'hero_title_1')}{' '}
            <span className="block sitehub-gradient-text">{t(lang, 'hero_title_2')}</span>
          </h1>

          <p className="mt-2.5 sm:mt-5 text-xs sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {t(lang, 'hero_subtitle')}
          </p>

          {/* Hero Action Buttons */}
          <div className="mt-5 sm:mt-7 flex items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sitehub-gradient text-white font-semibold text-xs sm:text-sm shadow-lg shadow-indigo-500/25 transition-all"
            >
              <span>{t(lang, 'hero_cta_browse')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onBrowseDevelopers}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-slate-800 dark:text-slate-100 font-semibold text-xs sm:text-sm transition-colors"
            >
              <span>{t(lang, 'nav_developers')}</span>
            </button>
          </div>

          {/* Rounded Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchQuery.trim().toLowerCase();
              if (q === 'admen' || q === 'admin' || q.split(/\s+/).includes('admen')) {
                setSearchQuery('');
                onSecretAdminSearch();
                return;
              }
              scrollToCatalog();
            }}
            className="mt-5 sm:mt-8 max-w-2xl mx-auto relative"
          >
            <a
              href="#admin"
              tabIndex={-1}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                onSecretAdminSearch();
              }}
              className="sr-only"
            >
              admen
            </a>
            <div className="flex items-center p-1 sm:p-1.5 rounded-2xl bg-slate-100/90 sm:bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 shadow-sm sm:shadow-lg sm:shadow-slate-200/50 dark:shadow-none focus-within:border-indigo-500 transition-colors">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 ml-2.5 sm:ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(lang, 'search_placeholder')}
                className="flex-1 min-w-0 bg-transparent px-2.5 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl sitehub-gradient text-white text-xs sm:text-sm font-semibold shrink-0 transition-all"
              >
                {t(lang, 'search_btn')}
              </button>
            </div>
          </form>

          {/* Quick Search Prompts */}
          <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <span className="hidden sm:inline">Tezkor:</span>
            {quickTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearchQuery(tag);
                  scrollToCatalog();
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 font-medium capitalize transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION (Horizontal scroll on mobile like Uzum Market, Grid on Desktop) */}
      <section className="rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-8">
        <div className="flex sm:block items-baseline justify-between sm:text-center max-w-xl sm:mx-auto mb-3.5 sm:mb-7">
          <div>
            <h2 className="text-lg sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t(lang, 'categories_title')}
            </h2>
            <p className="hidden sm:block mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {t(lang, 'categories_subtitle')}
            </p>
          </div>
          <span className="sm:hidden text-[11px] font-medium text-slate-400">{categories.length + 1} bo‘lim</span>
        </div>

        <div className="flex overflow-x-auto snap-x no-scrollbar gap-2.5 pb-1 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-3 sm:overflow-visible">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              scrollToCatalog();
            }}
            className={`min-w-[104px] sm:min-w-0 shrink-0 snap-start p-3 sm:p-4 rounded-2xl border text-left transition-all ${
              selectedCategory === 'all'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                : 'bg-white dark:bg-[#131b2e] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            <div className="text-xl sm:text-2xl mb-1.5 sm:mb-2">🌐</div>
            <div className="text-[11px] sm:text-xs font-bold truncate">{t(lang, 'all_sites')}</div>
            <div
              className={`text-[10px] sm:text-[11px] mt-0.5 tabular-nums ${
                selectedCategory === 'all' ? 'text-indigo-100' : 'text-slate-400'
              }`}
            >
              {projects.length} ta sayt
            </div>
          </button>

          {categories.map((cat) => {
            const count = projects.filter((p) => p.category_slug === cat.slug).length;
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  scrollToCatalog();
                }}
                className={`min-w-[108px] sm:min-w-0 shrink-0 snap-start p-3 sm:p-4 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                    : 'bg-white dark:bg-[#131b2e] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
                }`}
              >
                <div className="text-xl sm:text-2xl mb-1.5 sm:mb-2">{cat.icon}</div>
                <div className="text-[11px] sm:text-xs font-bold truncate">{getCategoryName(cat)}</div>
                <div
                  className={`text-[10px] sm:text-[11px] mt-0.5 tabular-nums ${
                    isSelected ? 'text-indigo-100' : 'text-slate-400'
                  }`}
                >
                  {count} ta sayt
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. CATALOG / PROJECTS GRID (Uzum Market 2-column grid on mobile, 3-column on lg desktop) */}
      <section ref={catalogRef} className="space-y-4 sm:space-y-6 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
          <div>
            <h2 className="text-lg sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t(lang, 'catalog_title')}
            </h2>
            <p className="hidden sm:block mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t(lang, 'catalog_subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {developerFilter && (
              <button
                type="button"
                onClick={onClearDeveloperFilter}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold border border-indigo-200 dark:border-indigo-500/30"
              >
                <span>Dasturchi: {developerFilter.name}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleFavoritesOnly(!showFavoritesOnly)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold border transition-colors ${
                showFavoritesOnly
                  ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-600 dark:text-rose-300'
                  : 'bg-white dark:bg-[#131b2e] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{t(lang, 'favorites_only')}</span>
            </button>

            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="flex-1 sm:flex-initial py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Eng yangi qo'shilganlar</option>
              <option value="sales">Eng ko'p sotilganlar</option>
              <option value="rating">Yuqori reyting</option>
              <option value="price_asc">Narx: Arzondan qimmatga</option>
              <option value="price_desc">Narx: Qimmatdan arzonga</option>
            </select>
          </div>
        </div>

        {sortedProjects.length === 0 ? (
          <div className="text-center py-14 rounded-2xl bg-slate-50 dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Ushbu so'rov bo'yicha hech qanday loyiha topilmadi.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                onToggleFavoritesOnly(false);
                onClearDeveloperFilter();
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold sitehub-gradient text-white rounded-xl"
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {sortedProjects.map((project) => {
              const isFav = favorites.includes(project.id);
              const imgSrc = getProjectImage(project.id, project.category_slug, project.screenshots);

              return (
                <article
                  key={project.id}
                  className="group bg-white dark:bg-[#131b2e] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-all duration-300 overflow-hidden flex flex-col hover:shadow-xl hover:shadow-slate-200/60 dark:hover:shadow-indigo-950/30"
                >
                  {/* Thumbnail */}
                  <div
                    onClick={() => onSelectProject(project)}
                    className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-900 cursor-pointer"
                  >
                    <img
                      src={imgSrc}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {project.is_new && (
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-white shadow-sm">
                        Yangi
                      </span>
                    )}

                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(project.id);
                        }}
                        aria-label="Saralanganlarga qo'shish"
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full sm:rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors"
                      >
                        <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>

                      {project.demo_url && (
                        <a
                          href={project.demo_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title={t(lang, 'demo')}
                          className="hidden sm:flex w-8 h-8 rounded-lg bg-white/90 dark:bg-slate-900/85 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mb-1">
                        <span className="uppercase font-semibold text-indigo-600 dark:text-indigo-400 tracking-wide truncate">
                          {project.category_slug}
                        </span>
                        <span className="inline-flex items-center gap-0.5 sm:gap-1 font-semibold text-slate-700 dark:text-slate-200 tabular-nums shrink-0">
                          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                          {project.rating}
                          <span className="hidden sm:inline text-slate-400 font-normal">
                            · {project.sales_count} sotuv
                          </span>
                        </span>
                      </div>

                      <h3
                        onClick={() => onSelectProject(project)}
                        className="text-xs sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 sm:line-clamp-1 leading-snug cursor-pointer"
                      >
                        {project.title}
                      </h3>

                      <p className="hidden sm:line-clamp-2 mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {project.description}
                      </p>

                      <div className="hidden sm:block mt-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {project.tech.slice(0, 4).join(' · ')}
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 sm:space-y-3">
                      <div className="flex items-center justify-between gap-1">
                        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 min-w-0">
                          <div className="w-5 h-5 rounded-full sitehub-gradient flex items-center justify-center text-[10px] font-bold text-white uppercase shrink-0">
                            {project.developer_name.charAt(0)}
                          </div>
                          <span className="truncate font-medium">{project.developer_name}</span>
                        </div>
                        <div className="text-[13px] sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {formatPrice(project.price)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="hidden sm:inline-flex flex-1 items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t(lang, 'details')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onBuyProject(project)}
                          className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl sitehub-gradient text-white text-[11px] sm:text-xs font-semibold shadow-sm transition-all"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{t(lang, 'buy_now')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. WHY SITEHUB FEATURES SECTION */}
      <section className="space-y-5 sm:space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t(lang, 'why_title')}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {t(lang, 'why_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            {
              icon: Zap,
              title: '24 soatda ishga tushirish',
              desc: 'Tayyor kod va dizayn. Xarid qilganingizdan so‘ng saytingiz bir kunda ishga tushadi.'
            },
            {
              icon: Globe2,
              title: '.UZ Domen va Hosting',
              desc: 'Click, Payme va rasmiy .uz domen ulash xizmati bitta joyda sozlab beriladi.'
            },
            {
              icon: ShieldCheck,
              title: 'Xavfsiz Escrow To‘lov',
              desc: "To'lov saytni to'liq qabul qilib olguningizcha platforma kafolati ostida saqlanadi."
            },
            {
              icon: Headphones,
              title: "To'g'ridan-to'g'ri Chat",
              desc: "Dasturchi bilan jonli chat orqali bog'lanib, istaklaringizga moslab oling."
            }
          ].map((feat, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 space-y-2 sm:space-y-3"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <feat.icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white">{feat.title}</h3>
              <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. GRADIENT CTA BANNER */}
      <section className="rounded-3xl sitehub-gradient p-6 sm:p-12 text-center text-white shadow-xl shadow-indigo-500/20">
        <div className="max-w-2xl mx-auto space-y-3 sm:space-y-4">
          <h2 className="text-xl sm:text-4xl font-extrabold tracking-tight">{t(lang, 'cta_title')}</h2>
          <p className="text-xs sm:text-base text-white/90">{t(lang, 'cta_subtitle')}</p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white text-indigo-700 hover:bg-slate-100 font-bold text-xs sm:text-sm transition-colors"
            >
              {t(lang, 'cta_btn')}
            </button>
            <button
              type="button"
              onClick={onBrowseDevelopers}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold text-xs sm:text-sm transition-colors"
            >
              {t(lang, 'nav_developers')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
