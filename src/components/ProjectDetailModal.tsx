import React from 'react';
import { ProjectItem } from '../types';
import { getProjectImage } from '../utils/projectImages';
import {
  X,
  Star,
  ExternalLink,
  ShoppingCart,
  Code2,
  ShieldCheck
} from 'lucide-react';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onBuy: (project: ProjectItem) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onBuy
}) => {
  if (!project) return null;

  const imgSrc = getProjectImage(project.id, project.category_slug, project.screenshots);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Image Preview */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <img
            src={imgSrc}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <span className="absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-bold uppercase bg-white/90 dark:bg-slate-900/90 text-indigo-600 dark:text-indigo-400 backdrop-blur-sm border border-slate-200 dark:border-slate-700">
            {project.category_slug}
          </span>

          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3.5 py-2 rounded-xl sitehub-gradient text-white text-xs font-semibold shadow-md transition-all"
            >
              <span>Jonli Demoni Ko'rish</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Content Info */}
        <div className="mt-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {project.title}
              </h2>
              <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {project.price.toLocaleString('uz-UZ')} so'm
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider flex items-center gap-1.5 mb-2.5">
              <Code2 className="w-4 h-4 text-indigo-500" />
              <span>Ishlatilgan Texnologiyalar</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((techName, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#0a0f1e] text-slate-700 dark:text-slate-200 text-xs font-mono border border-slate-200 dark:border-slate-700"
                >
                  {techName}
                </span>
              ))}
            </div>
          </div>

          {/* Developer Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl sitehub-gradient flex items-center justify-center text-sm font-bold text-white uppercase">
                {project.developer_name.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{project.developer_name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 tabular-nums">
                  <span className="flex items-center gap-1 text-amber-500 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{project.developer_rating}</span>
                  </span>
                  <span>·</span>
                  <span>{project.developer_sales} ta sotuv</span>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Tasdiqlangan Muallif</span>
            </div>
          </div>

          {/* Purchase Action */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
            >
              Yopish
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBuy(project);
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl sitehub-gradient text-white text-xs font-bold shadow-md transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="tabular-nums">Hozir Xarid Qilish ({project.price.toLocaleString('uz-UZ')} so'm)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
