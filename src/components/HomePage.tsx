import { CSSProperties, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ArticleItem,
  Lang,
  PageKey,
  SiteContent,
  safeHref,
  safeImageUrl,
} from '../data/parsfolioData';
import { MaskedIcon } from './MaskedIcon';
import { Reveal } from './Reveal';
import { SectionTitle } from './SectionTitle';
import { TimelineList } from './TimelineList';

interface HomePageProps {
  lang: Lang;
  content: SiteContent;
  onNavigate: (page: PageKey) => void;
  onOpenArticle: (article: ArticleItem) => void;
}

const staggerStyle = (delayMs: number): CSSProperties =>
  ({ '--pf-delay': `${delayMs}ms` }) as CSSProperties;

export function HomePage({ lang, content, onNavigate, onOpenArticle }: HomePageProps) {
  const t = content.siteInfo[lang];
  const isRtl = lang === 'fa';

  const reviews = content.reviews;
  const [reviewIdx, setReviewIdx] = useState(0);
  const safeReviewIdx = reviews.length ? reviewIdx % reviews.length : 0;

  const homeArticles = content.articles.slice(0, 6);
  const [articleIdx, setArticleIdx] = useState(0);
  const safeArticleIdx = homeArticles.length ? articleIdx % homeArticles.length : 0;

  const nextReview = () =>
    reviews.length && setReviewIdx((i) => (i + 1) % reviews.length);
  const prevReview = () =>
    reviews.length && setReviewIdx((i) => (i - 1 + reviews.length) % reviews.length);

  const nextArticle = () =>
    homeArticles.length && setArticleIdx((i) => (i + 1) % homeArticles.length);
  const prevArticle = () =>
    homeArticles.length &&
    setArticleIdx((i) => (i - 1 + homeArticles.length) % homeArticles.length);

  const visibleReviews =
    reviews.length >= 2
      ? [reviews[safeReviewIdx], reviews[(safeReviewIdx + 1) % reviews.length]]
      : reviews;

  const visibleArticles =
    homeArticles.length >= 2
      ? [
          homeArticles[safeArticleIdx],
          homeArticles[(safeArticleIdx + 1) % homeArticles.length],
        ]
      : homeArticles;

  return (
    <div className="pf-container flex flex-col gap-12 sm:gap-[72px] pt-6 sm:pt-12 md:pt-[72px]">
      {/* 1. HERO SECTION */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-9 items-stretch">
        <div className="pf-hero-portrait-enter w-full max-w-[260px] mx-auto sm:max-w-none aspect-[5/6]">
          <div className="pf-float-frame relative w-full h-full rounded-[20px] sm:rounded-[24px] bg-[var(--primary-color)] overflow-hidden flex items-end justify-center transition-colors duration-300 shadow-[0_24px_60px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/15">
            <div
              aria-hidden="true"
              className="pf-float-ambient pointer-events-none absolute top-[44%] left-1/2 w-[78%] aspect-square rounded-full bg-white/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/12 via-transparent to-black/22"
            />
            <img
              src={safeImageUrl(content.heroImage, '/assets/images/PHimg.webp')}
              alt={t.firstName}
              referrerPolicy="no-referrer"
              className="pf-float-portrait relative z-10 w-full h-full object-contain object-bottom grayscale contrast-105 select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:gap-0 sm:aspect-[5/6] py-0.5 text-center sm:text-start items-center sm:items-stretch">
          <div className="flex flex-col gap-1.5 sm:gap-3 font-semibold items-center sm:items-start">
            <div className="pf-hero-item text-[18px] sm:text-[24px] leading-tight" style={staggerStyle(110)}>
              <span>{t.hello} </span>
              <span className="text-[var(--primary-color)]">...</span>
            </div>

            <h1
              className="pf-hero-item text-[25px] sm:text-[32px] leading-[1.2] flex flex-wrap items-baseline justify-center sm:justify-start gap-2 m-0"
              style={staggerStyle(210)}
            >
              {isRtl ? (
                <>
                  <span>{t.firstName}</span>
                  <span className="text-[var(--primary-color)]">{t.lastName}</span>
                </>
              ) : (
                <>
                  <span className="text-[var(--primary-color)]">{t.lastName}</span>
                  <span>{t.firstName}</span>
                </>
              )}
            </h1>

            <div
              className="pf-hero-item text-[17px] sm:text-[24px] leading-snug opacity-95"
              style={staggerStyle(310)}
            >
              {t.job}
            </div>
          </div>

          <p
            className="pf-hero-item text-[14.5px] sm:text-[20px] font-light leading-[1.55] sm:leading-[1.45] text-center sm:text-justify opacity-90 line-clamp-4"
            style={staggerStyle(410)}
          >
            {t.heroCaption}
          </p>

          <div className="pf-hero-item w-full max-w-[260px] sm:max-w-none" style={staggerStyle(520)}>
            {(() => {
              const cvHref = content.cvUrl ? safeHref(content.cvUrl) : '';
              const hasCv = Boolean(cvHref && cvHref !== '#');
              const isExternal = cvHref.startsWith('http://') || cvHref.startsWith('https://');
              if (hasCv) {
                return (
                  <a
                    href={cvHref}
                    download={content.cvFileName || 'resume'}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="pf-resume-btn no-underline"
                  >
                    <span className="pf-resume-label">{t.cvButton}</span>
                    <span className="pf-resume-arrow" aria-hidden="true">
                      {isRtl ? (
                        <ArrowLeft size={24} strokeWidth={2.5} />
                      ) : (
                        <ArrowRight size={24} strokeWidth={2.5} />
                      )}
                    </span>
                  </a>
                );
              }
              return (
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="pf-resume-btn"
                >
                  <span className="pf-resume-label">{t.cvButton}</span>
                  <span className="pf-resume-arrow" aria-hidden="true">
                    {isRtl ? (
                      <ArrowLeft size={24} strokeWidth={2.5} />
                    ) : (
                      <ArrowRight size={24} strokeWidth={2.5} />
                    )}
                  </span>
                </button>
              );
            })()}
          </div>
        </div>
      </section>

      {/* 2. ABOUT ME */}
      <Reveal>
        <section className="flex flex-col">
          <SectionTitle title={t.aboutTitle} />

          <h3 className="text-[16.5px] sm:text-[20px] font-semibold mt-5 sm:mt-8">{t.aboutHeadline}</h3>
          <p className="text-[14.5px] sm:text-[20px] font-light leading-[1.65] sm:leading-[1.6] text-justify mt-3 sm:mt-5 opacity-90">
            {t.aboutText}
          </p>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-6 mt-5 sm:mt-8">
            {t.infoBoxes.map((box, idx) => (
              <div
                key={`${box.title}-${idx}`}
                className="h-10 sm:h-12 rounded-full pf-bevel pf-bevel-primary px-3.5 sm:px-6 flex items-center gap-1.5 sm:gap-3 text-[12.5px] sm:text-[18px] whitespace-nowrap overflow-hidden hover:-translate-y-0.5"
              >
                <span className="font-semibold shrink-0">{box.title}</span>
                <span className="text-[var(--primary-color)] font-semibold shrink-0">:</span>
                <span className="font-light truncate opacity-90">{box.value}</span>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 3. WORK EXPERIENCE TIMELINE */}
      <Reveal>
        <section>
          <SectionTitle title={t.timelineTitle} />

          <TimelineList
            isRtl={isRtl}
            items={content.experiences.map((item) => ({
              date: isRtl ? item.dateFa : item.dateEn,
              title: isRtl ? item.positionFa : item.positionEn,
              subtitle: isRtl ? item.companyFa : item.companyEn,
            }))}
          />
        </section>
      </Reveal>

      {/* 4. SKILLS GRID */}
      <Reveal>
        <section>
          <SectionTitle title={t.skillsTitle} />

          <div className="grid grid-cols-4 gap-3 sm:gap-6 md:gap-9 mt-5 sm:mt-8">
            {content.skills.map((skill) => {
              const iconSrc = safeImageUrl(skill.icon);
              const isSvgIcon = iconSrc.endsWith('.svg');
              return (
                <div
                  key={skill.id}
                  title={skill.name}
                  aria-label={skill.name}
                  className="group aspect-square rounded-[12px] sm:rounded-[16px] pf-bevel pf-bevel-primary flex items-center justify-center hover:scale-105 cursor-pointer relative overflow-visible"
                >
                  {isSvgIcon ? (
                    <MaskedIcon
                      src={iconSrc}
                      size="48%"
                      className="bg-[var(--gray-500)] group-hover:bg-[var(--primary-color)] group-hover:scale-105"
                    />
                  ) : (
                    <img
                      src={iconSrc}
                      alt={skill.name}
                      referrerPolicy="no-referrer"
                      className="w-1/2 h-1/2 object-contain grayscale group-hover:grayscale-0 transition-all duration-200"
                    />
                  )}
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 absolute -bottom-2 translate-y-1 group-hover:translate-y-full text-[12px] whitespace-nowrap text-[var(--text-color)] bg-[var(--gray-900)] border border-[var(--gray-700)] px-2.5 py-0.5 rounded-md shadow-lg z-20">
                    {skill.name}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* 5. CLIENT TESTIMONIALS CAROUSEL */}
      {reviews.length > 0 && (
        <Reveal>
          <section>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <SectionTitle title={t.reviewsTitle} />
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={prevReview}
                  aria-label={isRtl ? 'نظر قبلی' : 'Previous review'}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--primary-color)] hover:bg-[var(--gray-900)] border border-transparent hover:border-[var(--gray-700)] cursor-pointer transition-all"
                >
                  {isRtl ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
                <button
                  type="button"
                  onClick={nextReview}
                  aria-label={isRtl ? 'نظر بعدی' : 'Next review'}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--primary-color)] hover:bg-[var(--gray-900)] border border-transparent hover:border-[var(--gray-700)] cursor-pointer transition-all"
                >
                  {isRtl ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-5 sm:mt-8">
              {visibleReviews.map((review, i) => (
                <div
                  key={`${review.id}-${safeReviewIdx}`}
                  className={`group rounded-[14px] sm:rounded-[16px] pf-bevel pf-bevel-primary p-4 sm:p-6 flex flex-col justify-between min-h-[172px] sm:min-h-[212px] pf-card-swap ${
                    i === 1 ? 'hidden sm:flex' : 'flex'
                  }`}
                >
                  <p className="text-[14px] sm:text-[16px] leading-[1.55] sm:leading-[1.5] text-justify opacity-90 line-clamp-4 min-h-[76px] sm:min-h-[96px]">
                    {isRtl ? review.quoteFa : review.quoteEn}
                  </p>

                  <div className="flex items-center gap-2.5 sm:gap-3 pt-4 mt-4 sm:pt-6 sm:mt-6 border-t border-[var(--gray-500)]">
                    <div className="relative w-9 h-9 sm:w-[42px] sm:h-[42px] rounded-full overflow-hidden shrink-0 border-[1.5px] border-[var(--primary-color)]">
                      <img
                        src={safeImageUrl(review.avatar)}
                        alt={isRtl ? review.nameFa : review.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover grayscale"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-[var(--primary-color)] opacity-0 group-hover:opacity-30 transition-opacity duration-200 pointer-events-none"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 sm:gap-1 text-[13.5px] sm:text-[15px] leading-none">
                      <span className="font-semibold">
                        {isRtl ? review.nameFa : review.nameEn}
                      </span>
                      <span className="opacity-75 text-[12px] sm:text-[14px]">
                        {isRtl ? review.companyFa : review.companyEn}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 mt-5">
              {reviews.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  aria-label={`${isRtl ? 'اسلاید' : 'Slide'} ${i + 1}`}
                  onClick={() => setReviewIdx(i)}
                  className={`h-2 rounded-full cursor-pointer transition-all duration-200 ${
                    i === safeReviewIdx
                      ? 'w-6 bg-[var(--primary-color)]'
                      : 'w-2 bg-[var(--gray-700)] hover:bg-[var(--gray-500)]'
                  }`}
                />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* 6. SERVICES */}
      <Reveal>
        <section>
          <SectionTitle title={t.servicesTitle} />

          <div className="flex flex-col gap-3.5 sm:gap-6 mt-5 sm:mt-8">
            {content.services.map((service) => (
              <div
                key={service.id}
                className="group flex items-stretch border border-[var(--gray-700)] rounded-[10px] overflow-hidden transition-all duration-250 hover:border-[var(--gray-500)] hover:-translate-y-0.5"
              >
                <div className="w-[7px] sm:w-[10px] shrink-0 bg-[var(--primary-color)] opacity-50 group-hover:opacity-100 transition-opacity duration-250" />
                <div className="bg-[var(--gray-900)] p-3.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 flex-1">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 flex items-center justify-center">
                      <MaskedIcon
                        src={safeImageUrl(service.icon)}
                        size="100%"
                        className="bg-[var(--primary-color)] opacity-50 group-hover:opacity-100"
                      />
                    </div>
                    <h3 className="text-[16px] sm:text-[20px] font-semibold">
                      {isRtl ? service.titleFa : service.titleEn}
                    </h3>
                  </div>
                  <p className="text-[13.5px] sm:text-[16px] font-light leading-[1.6] text-justify opacity-90 line-clamp-2">
                    {isRtl ? service.descFa : service.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 7. ARTICLES CAROUSEL */}
      {homeArticles.length > 0 && (
        <Reveal>
          <section>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <SectionTitle title={t.articlesTitle} />
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={prevArticle}
                  aria-label={isRtl ? 'مقاله قبلی' : 'Previous article'}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--primary-color)] hover:bg-[var(--gray-900)] border border-transparent hover:border-[var(--gray-700)] cursor-pointer transition-all"
                >
                  {isRtl ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
                <button
                  type="button"
                  onClick={nextArticle}
                  aria-label={isRtl ? 'مقاله بعدی' : 'Next article'}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--primary-color)] hover:bg-[var(--gray-900)] border border-transparent hover:border-[var(--gray-700)] cursor-pointer transition-all"
                >
                  {isRtl ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-5 sm:mt-8">
              {visibleArticles.map((article, i) => (
                <button
                  key={`${article.id}-${safeArticleIdx}`}
                  type="button"
                  onClick={() => onOpenArticle(article)}
                  className={`group pf-media-card text-start rounded-[14px] sm:rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer pf-card-swap ${
                    i === 1 ? 'hidden sm:flex' : 'flex'
                  }`}
                >
                  <div className="relative w-full h-[156px] sm:h-[192px] overflow-hidden border-b border-[var(--gray-700)]">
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
                      className="absolute bottom-2.5 end-2.5 sm:bottom-3 sm:end-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--primary-color)] text-white flex items-center justify-center opacity-0 translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-lg"
                    >
                      {isRtl ? <ArrowUpLeft size={17} /> : <ArrowUpRight size={17} />}
                    </span>
                  </div>

                  <div className="py-2.5 px-4 sm:px-5 flex flex-col justify-between gap-2 sm:gap-2.5 flex-1">
                    <h3 className="text-[14.5px] sm:text-[16px] font-semibold leading-[1.5] line-clamp-2 min-h-[42px] sm:min-h-[48px] transition-colors duration-250 group-hover:text-[var(--primary-color)]">
                      {isRtl ? article.titleFa : article.titleEn}
                    </h3>
                    <div className="flex items-center gap-2 pt-2 border-t border-[var(--gray-500)] text-[12.5px] sm:text-[14px] opacity-80 tabular-nums">
                      <Calendar size={14} className="text-[var(--primary-color)] shrink-0" />
                      <span>{isRtl ? article.dateFa : article.dateEn}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </Reveal>
      )}
    </div>
  );
}
