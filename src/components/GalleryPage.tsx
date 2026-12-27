import { useState } from 'react';
import { ArrowUpLeft, ArrowUpRight, Images } from 'lucide-react';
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
          const totalImages = new Set(
            [project.image, ...(Array.isArray(project.images) ? project.images : [])].filter(Boolean)
          ).size;

          return (
            <button
              key={`${project.id}-${selectedCat}`}
              type="button"
              onClick={() => onOpenProject(project)}
              className="group pf-media-card text-start rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer pf-fade-in"
            >
              <div className="relative aspect-[3/2] overflow-hidden border-b border-[var(--gray-700)]">
                <img
                  src={safeImageUrl(project.image)}
                  alt={isRtl ? project.titleFa : project.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[var(--primary-color)] opacity-15 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none"
                />
                <span aria-hidden="true" className="pf-media-sheen" />

                {totalImages > 1 && (
                  <span className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 tabular-nums">
                    <Images size={13} />
                    <span>{totalImages}</span>
                  </span>
                )}

                <span
                  aria-hidden="true"
                  className="absolute bottom-3 end-3 w-9 h-9 rounded-full bg-[var(--primary-color)] text-white flex items-center justify-center opacity-0 translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-lg"
                >
                  {isRtl ? <ArrowUpLeft size={18} /> : <ArrowUpRight size={18} />}
                </span>
              </div>

              <div className="p-4 flex flex-col justify-between gap-2.5 flex-1">
                <h3 className="text-[16px] font-semibold leading-[1.5] transition-colors duration-250 group-hover:text-[var(--primary-color)]">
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
