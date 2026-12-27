import { useState } from 'react';
import {
  Lang,
  PROJECT_CATEGORIES,
  ProjectItem,
  SiteContent,
  safeImageUrl,
} from '../data/parsfolioData';
import { SectionTitle } from './SectionTitle';

interface GalleryPageProps {
  lang: Lang;
  content: SiteContent;
  onOpenProject: (project: ProjectItem) => void;
}

export function GalleryPage({ lang, content, onOpenProject }: GalleryPageProps) {
  const isRtl = lang === 'fa';
  const t = content.siteInfo[lang];
  const [selectedCat, setSelectedCat] = useState<string>('all');

  const filtered =
    selectedCat === 'all'
      ? content.projects
      : content.projects.filter((p) => {
          const catObj = PROJECT_CATEGORIES.find((c) => c.id === selectedCat);
          if (!catObj) return true;
          return p.categoriesFa.includes(catObj.fa);
        });

  return (
    <div className="pf-container flex flex-col gap-8 pt-12 md:pt-[72px] pf-fade-in">
      <SectionTitle title={t.galleryTitle} as="h1" />

      <div
        className="flex flex-wrap items-center gap-2.5"
        role="tablist"
        aria-label={isRtl ? 'دسته‌بندی نمونه‌کارها' : 'Portfolio categories'}
      >
        {PROJECT_CATEGORIES.map((cat) => {
          const isActive = selectedCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-5 py-2 rounded-full text-[15px] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ${
                isActive
                  ? 'bg-[var(--primary-color)] text-white font-semibold shadow-sm'
                  : 'pf-bevel text-[var(--text-color)] opacity-85 hover:opacity-100'
              }`}
            >
              {isRtl ? cat.fa : cat.en}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {filtered.map((project) => {
          const tags = isRtl ? project.categoriesFa : project.categoriesEn;
          return (
            <button
              key={`${project.id}-${selectedCat}`}
              type="button"
              onClick={() => onOpenProject(project)}
              className="group text-start rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-[var(--primary-color)] pf-fade-in"
            >
              <div className="relative aspect-[3/2] overflow-hidden border-b border-[var(--gray-700)]">
                <img
                  src={safeImageUrl(project.image)}
                  alt={isRtl ? project.titleFa : project.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[var(--primary-color)] opacity-15 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none"
                />
              </div>

              <div className="p-4 flex flex-col justify-between gap-2.5 flex-1">
                <h3 className="text-[16px] font-semibold leading-[1.5]">
                  {isRtl ? project.titleFa : project.titleEn}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-[13px] opacity-75">
                  {tags.map((tag, i) => (
                    <span key={`${tag}-${i}`} className="inline-flex items-center gap-2">
                      {i > 0 && <span aria-hidden="true">·</span>}
                      <span>#{tag}</span>
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
