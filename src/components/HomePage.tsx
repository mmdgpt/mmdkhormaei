import { CSSProperties, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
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
    <div className="pf-container flex flex-col gap-[72px] pt-12 md:pt-[72px]">
      {/* 1. HERO SECTION */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-9 items-stretch">
        <div className="pf-hero-portrait-enter w-full aspect-[5/6]">
          <div className="pf-float-frame relative w-full h-full rounded-[24px] bg-[var(--primary-color)] overflow-hidden flex items-end justify-center transition-colors duration-300 shadow-[0_24px_60px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/15">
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

        <div className="flex flex-col justify-between gap-6 sm:gap-0 sm:aspect-[5/6] py-0.5">
          <div className="flex flex-col gap-3 font-semibold">
            <div className="pf-hero-item text-[24px] leading-tight" style={staggerStyle(110)}>
              <span>{t.hello} </span>
              <span className="text-[var(--primary-color)]">...</span>
            </div>

            <h1
              className="pf-hero-item text-[32px] leading-[1.2] flex flex-wrap items-baseline gap-2 m-0"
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
              className="pf-hero-item text-[22px] sm:text-[24px] leading-snug opacity-95"
              style={staggerStyle(310)}
            >
              {t.job}
            </div>
          </div>

          <p
            className="pf-hero-item text-[18px] sm:text-[20px] font-light leading-[1.45] text-justify opacity-90 line-clamp-4"
            style={staggerStyle(410)}
          >
            {t.heroCaption}
          </p>

          <div className="pf-hero-item" style={staggerStyle(520)}>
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

          <h3 className="text-[20px] font-semibold mt-8">{t.aboutHeadline}</h3>
          <p className="text-[18px] sm:text-[20px] font-light leading-[1.6] text-justify mt-5 opacity-90">
            {t.aboutText}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
            {t.infoBoxes.map((box, idx) => (
              <div
                key={`${box.title}-${idx}`}
                className="h-12 rounded-full pf-bevel pf-bevel-primary px-6 flex items-center gap-3 text-[18px] whitespace-nowrap overflow-hidden hover:-translate-y-0.5"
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

          <div className="mt-8 relative" dir="ltr">
            <div className="flex flex-col">
              {content.experiences.map((item, idx) => {
                const isLast = idx === content.experiences.length - 1;
                const onRightHalf = isRtl ? idx % 2 === 0 : idx % 2 === 1;

                return (
                  <div
                    key={`${item.companyEn}-${idx}`}
                    className={`group relative w-full sm:w-1/2 flex flex-col gap-1 ${
                      !isLast ? 'pb-10 sm:pb-12' : ''
                    } ${
                      onRightHalf
                        ? 'sm:ml-auto sm:pl-7 sm:items-start sm:text-left'
                        : 'sm:mr-auto sm:pr-7 sm:items-end sm:text-right'
                    } ${isRtl ? 'pr-7 sm:pr-0 items-end text-right' : 'pl-7 sm:pl-0 items-start text-left'}`}
                  >
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-2 bottom-[-8px] w-[3px] bg-[var(--gray-700)] transition-colors duration-300 group-hover:bg-[var(--gray-500)] ${
                          isRtl ? 'right-[6.5px]' : 'left-[6.5px]'
                        } ${
                          onRightHalf
                            ? 'sm:right-auto sm:left-[-1.5px]'
                            : 'sm:left-auto sm:right-[-1.5px]'
                        }`}
                      />
                    )}

                    <span
                      aria-hidden="true"
                      className={`absolute top-1.5 w-4 h-4 rounded-full bg-[var(--gray-700)] flex items-center justify-center transition-all duration-300 group-hover:bg-[var(--primary-color)] group-hover:scale-115 group-hover:shadow-[0_0_0_5px_color-mix(in_srgb,var(--primary-color)_20%,transparent)] z-10 ${
                        isRtl ? 'right-0' : 'left-0'
                      } ${
                        onRightHalf
                          ? 'sm:right-auto sm:left-[-8px]'
                          : 'sm:left-auto sm:right-[-8px]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[var(--bg-color)]" />
                    </span>

                    <span dir={isRtl ? 'rtl' : 'ltr'} className="text-[16px] opacity-80 tabular-nums">
                      {isRtl ? item.dateFa : item.dateEn}
                    </span>
                    <span dir={isRtl ? 'rtl' : 'ltr'} className="text-[19px] font-semibold leading-snug">
                      {isRtl ? item.positionFa : item.positionEn}
                    </span>
                    <div dir={isRtl ? 'rtl' : 'ltr'} className="flex items-center gap-1 text-[17px] opacity-90">
                      {onRightHalf ? (
                        <ChevronRight size={16} className="text-[var(--primary-color)] shrink-0 hidden sm:inline-block" />
                      ) : (
                        <ChevronLeft size={16} className="text-[var(--primary-color)] shrink-0 hidden sm:inline-block" />
                      )}
                      {isRtl ? (
                        <ChevronLeft size={16} className="text-[var(--primary-color)] shrink-0 sm:hidden" />
                      ) : (
                        <ChevronRight size={16} className="text-[var(--primary-color)] shrink-0 sm:hidden" />
                      )}
                      <span>{isRtl ? item.companyFa : item.companyEn}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4. SKILLS GRID */}
      <Reveal>
        <section>
          <SectionTitle title={t.skillsTitle} />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-9 mt-8">
            {content.skills.map((skill) => {
              const iconSrc = safeImageUrl(skill.icon);
              const isSvgIcon = iconSrc.endsWith('.svg');
              return (
                <div
                  key={skill.id}
                  title={skill.name}
                  aria-label={skill.name}
                  className="group aspect-square rounded-[16px] pf-bevel pf-bevel-primary flex items-center justify-center hover:scale-105 cursor-pointer relative overflow-visible"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
              {visibleReviews.map((review, i) => (
                <div
                  key={`${review.id}-${safeReviewIdx}`}
                  className={`group rounded-[16px] pf-bevel pf-bevel-primary p-6 flex flex-col justify-between min-h-[212px] pf-card-swap ${
                    i === 1 ? 'hidden sm:flex' : 'flex'
                  }`}
                >
                  <p className="text-[16px] leading-[1.5] text-justify opacity-90 line-clamp-4 min-h-[96px]">
                    {isRtl ? review.quoteFa : review.quoteEn}
                  </p>

                  <div className="flex items-center gap-3 pt-6 mt-6 border-t border-[var(--gray-500)]">
                    <div className="relative w-[42px] h-[42px] rounded-full overflow-hidden shrink-0 border-[1.5px] border-[var(--primary-color)]">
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
                    <div className="flex flex-col gap-1 text-[15px] leading-none">
                      <span className="font-semibold">
                        {isRtl ? review.nameFa : review.nameEn}
                      </span>
                      <span className="opacity-75 text-[14px]">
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

          <div className="flex flex-col gap-6 mt-8">
            {content.services.map((service) => (
              <div
                key={service.id}
                className="group flex items-stretch border border-[var(--gray-700)] rounded-[10px] overflow-hidden transition-all duration-250 hover:border-[var(--gray-500)] hover:-translate-y-0.5"
              >
                <div className="w-[10px] shrink-0 bg-[var(--primary-color)] opacity-50 group-hover:opacity-100 transition-opacity duration-250" />
                <div className="bg-[var(--gray-900)] p-5 flex flex-col gap-2 flex-1">
                  <div className="flex items-center gap-3">
                    <MaskedIcon
                      src={safeImageUrl(service.icon)}
                      size={32}
                      className="bg-[var(--primary-color)] opacity-50 group-hover:opacity-100"
                    />
                    <h3 className="text-[20px] font-semibold">
                      {isRtl ? service.titleFa : service.titleEn}
                    </h3>
                  </div>
                  <p className="text-[16px] font-light leading-[1.6] text-justify opacity-90 line-clamp-2">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
              {visibleArticles.map((article, i) => (
                <button
                  key={`${article.id}-${safeArticleIdx}`}
                  type="button"
                  onClick={() => onOpenArticle(article)}
                  className={`group text-start rounded-[16px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer transition-all duration-250 hover:-translate-y-1 hover:border-[var(--primary-color)] pf-card-swap ${
                    i === 1 ? 'hidden sm:flex' : 'flex'
                  }`}
                >
                  <div className="relative w-full h-[192px] overflow-hidden border-b border-[var(--gray-700)]">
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

                  <div className="py-2.5 px-5 flex flex-col justify-between gap-2.5 flex-1">
                    <h3 className="text-[16px] font-semibold leading-[1.5] line-clamp-2 min-h-[48px]">
                      {isRtl ? article.titleFa : article.titleEn}
                    </h3>
                    <div className="flex items-center gap-2 pt-2 border-t border-[var(--gray-500)] text-[14px] opacity-80 tabular-nums">
                      <Calendar size={15} className="text-[var(--primary-color)] shrink-0" />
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
