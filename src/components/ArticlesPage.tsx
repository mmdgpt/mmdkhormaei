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
    <div className="pf-container flex flex-col gap-8 pt-12 md:pt-[72px] pf-fade-in">
      <SectionTitle title={t.articlesTitle} as="h1" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {content.articles.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => onOpenArticle(article)}
            className="group pf-media-card text-start rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer"
          >
            <div className="relative h-[192px] overflow-hidden border-b border-[var(--gray-700)]">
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
                className="absolute bottom-3 end-3 w-9 h-9 rounded-full bg-[var(--primary-color)] text-white flex items-center justify-center opacity-0 translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-lg"
              >
                {isRtl ? <ArrowUpLeft size={18} /> : <ArrowUpRight size={18} />}
              </span>
            </div>

            <div className="p-4 flex flex-col justify-between gap-3 flex-1">
              <h3 className="text-[16px] font-semibold leading-[1.55] line-clamp-2 min-h-[50px] transition-colors duration-250 group-hover:text-[var(--primary-color)]">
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
