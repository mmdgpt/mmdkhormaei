import { ArrowUpLeft, ArrowUpRight, Calendar } from 'lucide-react';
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
    <div className="pf-container flex flex-col gap-5 sm:gap-8 pt-6 sm:pt-12 md:pt-[72px] pf-fade-in">
      <SectionTitle title={t.articlesTitle} as="h1" />

      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {content.articles.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => onOpenArticle(article)}
            className="group pf-media-card text-start rounded-[12px] sm:rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer"
          >
            <div className="relative h-[108px] sm:h-[192px] overflow-hidden border-b border-[var(--gray-700)]">
              <img
                src={safeImageUrl(article.image)}
                alt={isRtl ? article.titleFa : article.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[var(--primary-color)] opacity-22 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none"
              />
              <span aria-hidden="true" className="pf-media-sheen" />
              <span
                aria-hidden="true"
                className="absolute bottom-2 end-2 sm:bottom-3 sm:end-3 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[var(--primary-color)] text-white flex items-center justify-center opacity-0 translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-lg"
              >
                {isRtl ? (
                  <ArrowUpLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                ) : (
                  <ArrowUpRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                )}
              </span>
            </div>

            <div className="p-2.5 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3 flex-1">
              <h3 className="text-[12.5px] sm:text-[16px] font-semibold leading-[1.45] sm:leading-[1.55] line-clamp-2 min-h-[36px] sm:min-h-[50px] transition-colors duration-250 group-hover:text-[var(--primary-color)]">
                {isRtl ? article.titleFa : article.titleEn}
              </h3>

              <div className="flex items-center justify-between gap-1 pt-2 sm:pt-2.5 border-t border-[var(--gray-500)] text-[10.5px] sm:text-[14px] opacity-80 tabular-nums">
                <span className="inline-flex items-center gap-1 sm:gap-2 truncate">
                  <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--primary-color)] shrink-0" />
                  <span className="truncate">{isRtl ? article.dateFa : article.dateEn}</span>
                </span>
                <span className="hidden sm:inline text-[13px] opacity-75 truncate">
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
