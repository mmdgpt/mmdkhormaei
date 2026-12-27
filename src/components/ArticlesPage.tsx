import { Calendar } from 'lucide-react';
import { ArticleItem, Lang, SiteContent, safeImageUrl } from '../data/parsfolioData';
import { SectionTitle } from './SectionTitle';

interface ArticlesPageProps {
  lang: Lang;
  content: SiteContent;
  onOpenArticle: (article: ArticleItem) => void;
}

export function ArticlesPage({ lang, content, onOpenArticle }: ArticlesPageProps) {
  const isRtl = lang === 'fa';
  const t = content.siteInfo[lang];

  return (
    <div className="pf-container flex flex-col gap-8 pt-12 md:pt-[72px] pf-fade-in">
      <SectionTitle title={t.articlesTitle} as="h1" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {content.articles.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => onOpenArticle(article)}
            className="group text-start rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-[var(--primary-color)]"
          >
            <div className="relative h-[192px] overflow-hidden border-b border-[var(--gray-700)]">
              <img
                src={safeImageUrl(article.image)}
                alt={isRtl ? article.titleFa : article.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[var(--primary-color)] opacity-20 group-hover:opacity-35 transition-opacity duration-300 pointer-events-none"
              />
            </div>

            <div className="p-4 flex flex-col justify-between gap-3 flex-1">
              <h3 className="text-[16px] font-semibold leading-[1.55] line-clamp-2 min-h-[50px]">
                {isRtl ? article.titleFa : article.titleEn}
              </h3>

              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--gray-500)] text-[14px] opacity-80 tabular-nums">
                <span className="inline-flex items-center gap-2">
                  <Calendar size={14} className="text-[var(--primary-color)] shrink-0" />
                  <span>{isRtl ? article.dateFa : article.dateEn}</span>
                </span>
                <span className="text-[13px] opacity-75">
                  {(isRtl ? article.tagsFa : article.tagsEn)[0] || ''}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
