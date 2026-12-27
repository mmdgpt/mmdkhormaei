import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, Clock, Send, Share2, X } from 'lucide-react';
import { ArticleItem, Lang, ProjectItem, SiteStrings, safeImageUrl } from '../data/parsfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  lang: Lang;
  strings: SiteStrings;
  onClose: () => void;
}

export function ProjectModal({ project, lang, strings, onClose }: ProjectModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(() => {
    if (!project) return [];
    const raw = [project.image, ...(Array.isArray(project.images) ? project.images : [])];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const url of raw) {
      const safe = safeImageUrl(url);
      if (safe && !seen.has(safe)) {
        seen.add(safe);
        out.push(safe);
      }
    }
    return out;
  }, [project]);

  useEffect(() => {
    setSlideIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (slides.length > 1) {
        if (e.key === 'ArrowRight') {
          setSlideIdx((prev) => (prev + 1) % slides.length);
        } else if (e.key === 'ArrowLeft') {
          setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
        }
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose, slides.length]);

  if (!project || typeof document === 'undefined') return null;
  const isRtl = lang === 'fa';
  const t = strings;
  const tags = isRtl ? project.categoriesFa : project.categoriesEn;
  const safeIdx = slides.length > 0 ? slideIdx % slides.length : 0;
  const currentSrc = slides[safeIdx] || '';

  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[700px] max-h-[90vh] overflow-y-auto rounded-[22px] bg-[var(--gray-900)] border border-[var(--gray-700)] shadow-[0_28px_70px_rgba(0,0,0,0.5)] pf-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[3/2] bg-black overflow-hidden">
          {currentSrc && (
            <img
              key={currentSrc}
              src={currentSrc}
              alt={isRtl ? project.titleFa : project.titleEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pf-card-swap"
            />
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="absolute top-4 end-4 w-10 h-10 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer hover:bg-[var(--primary-color)] transition-colors z-10"
          >
            <X size={20} />
          </button>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={isRtl ? nextSlide : prevSlide}
                aria-label={isRtl ? 'تصویر بعدی' : 'Previous image'}
                className="absolute top-1/2 -translate-y-1/2 start-3 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer hover:bg-[var(--primary-color)] transition-all hover:scale-105 active:scale-95"
              >
                {isRtl ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
              </button>
              <button
                type="button"
                onClick={isRtl ? prevSlide : nextSlide}
                aria-label={isRtl ? 'تصویر قبلی' : 'Next image'}
                className="absolute top-1/2 -translate-y-1/2 end-3 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer hover:bg-[var(--primary-color)] transition-all hover:scale-105 active:scale-95"
              >
                {isRtl ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
              </button>

              <div
                dir="ltr"
                className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-white text-[12px] font-semibold tabular-nums flex items-center gap-2"
              >
                <span>
                  {safeIdx + 1} / {slides.length}
                </span>
              </div>
            </>
          )}
        </div>

        {slides.length > 1 && (
          <div className="px-5 pt-4 flex items-center gap-2.5 overflow-x-auto pb-1">
            {slides.map((src, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`${isRtl ? 'تصویر' : 'Image'} ${idx + 1}`}
                  className={`relative w-16 h-12 rounded-[10px] overflow-hidden shrink-0 border-2 cursor-pointer transition-all duration-200 ${
                    active
                      ? 'border-[var(--primary-color)] scale-105 shadow-md'
                      : 'border-[var(--gray-700)] opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="p-6 flex flex-col gap-4">
          <h3 className="text-[22px] font-semibold leading-snug">
            {isRtl ? project.titleFa : project.titleEn}
          </h3>

          <p className="text-[16px] font-light leading-[1.7] text-justify opacity-90">
            {isRtl ? project.descFa : project.descEn}
          </p>

          <div className="pt-4 mt-2 border-t border-[var(--gray-700)] flex flex-wrap items-center justify-between gap-3 text-[14px]">
            <div className="flex items-center gap-2 text-[var(--text-color)] opacity-80">
              <span className="font-semibold text-[var(--primary-color)]">{t.tagsLabel}:</span>
              <span>{tags.join(' · ')}</span>
            </div>

            <a
              href={`https://t.me/share/url?text=${encodeURIComponent(
                isRtl ? project.titleFa : project.titleEn
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[var(--text-color)] hover:text-[var(--primary-color)] transition-colors"
            >
              <Share2 size={15} />
              <span>{t.shareLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface ArticleModalProps {
  article: ArticleItem | null;
  lang: Lang;
  strings: SiteStrings;
  onClose: () => void;
}

export function ArticleModal({ article, lang, strings, onClose }: ArticleModalProps) {
  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [article, onClose]);

  if (!article || typeof document === 'undefined') return null;
  const isRtl = lang === 'fa';
  const t = strings;
  const paragraphs = isRtl ? article.paragraphsFa : article.paragraphsEn;
  const tags = isRtl ? article.tagsFa : article.tagsEn;
  const wordCount = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
  const readMins = Math.max(1, Math.ceil(wordCount / 140));

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <article
        className="w-full max-w-[700px] max-h-[90vh] overflow-y-auto rounded-[22px] bg-[var(--gray-900)] border border-[var(--gray-700)] shadow-[0_28px_70px_rgba(0,0,0,0.5)] pf-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[220px] sm:h-[260px] overflow-hidden border-b border-[var(--gray-700)]">
          <img
            src={safeImageUrl(article.image)}
            alt={isRtl ? article.titleFa : article.titleEn}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover grayscale"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[var(--primary-color)] opacity-25 pointer-events-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="absolute top-4 end-4 w-10 h-10 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer hover:bg-[var(--primary-color)] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 sm:p-7 flex flex-col gap-5">
          <h2 className="text-[22px] sm:text-[24px] font-semibold leading-[1.4]">
            {isRtl ? article.titleFa : article.titleEn}
          </h2>

          <div className="flex flex-wrap items-center gap-3 text-[14px] opacity-80 border-b border-[var(--gray-700)] pb-4 tabular-nums">
            <span>{isRtl ? 'ایلیا حسینی' : 'Ilya Hosseini'}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-[var(--primary-color)]" />
              {isRtl ? article.dateFa : article.dateEn}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} className="text-[var(--primary-color)]" />
              {t.readingTimeLabel}: {readMins} {t.minuteLabel}
            </span>
          </div>

          <div className="flex flex-col gap-4 text-[16px] sm:text-[17px] font-light leading-[1.85] text-justify opacity-90">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="pt-4 mt-2 border-t border-[var(--gray-700)] flex flex-wrap items-center justify-between gap-3 text-[14px]">
            <div className="flex items-center gap-2 opacity-80">
              <span className="font-semibold text-[var(--primary-color)]">{t.tagsLabel}:</span>
              <span>{tags.join(' · ')}</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={`https://t.me/share/url?text=${encodeURIComponent(
                  isRtl ? article.titleFa : article.titleEn
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--text-color)] hover:text-[var(--primary-color)] transition-colors"
              >
                <Send size={14} />
                <span>{t.shareLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>,
    document.body
  );
}

interface ImageLightboxProps {
  src: string | null;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

export function ImageLightbox({ src, title, subtitle, onClose }: ImageLightboxProps) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [src, onClose]);

  if (!src || typeof document === 'undefined') return null;

  // Portal to document.body so parent CSS transforms/animations never shift fixed centering
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-w-[780px] w-full flex flex-col gap-3 pf-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="self-end w-10 h-10 rounded-full bg-white/10 hover:bg-[var(--primary-color)] text-white flex items-center justify-center cursor-pointer transition-colors"
        >
          <X size={20} />
        </button>
        <img
          src={src}
          alt={title}
          referrerPolicy="no-referrer"
          className="w-full max-h-[75vh] object-contain rounded-[16px] border border-[var(--gray-700)] bg-[var(--gray-900)]"
        />
        <div className="text-center text-white">
          <div className="font-semibold text-[18px]">{title}</div>
          {subtitle && <div className="text-[14px] opacity-75">{subtitle}</div>}
        </div>
      </div>
    </div>,
    document.body
  );
}
