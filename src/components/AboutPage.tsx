import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Lang, LicenseItem, SiteContent, safeImageUrl } from '../data/parsfolioData';
import { ImageLightbox } from './Modals';
import { Reveal } from './Reveal';
import { SectionTitle } from './SectionTitle';

interface AboutPageProps {
  lang: Lang;
  content: SiteContent;
}

export function AboutPage({ lang, content }: AboutPageProps) {
  const isRtl = lang === 'fa';
  const t = content.siteInfo[lang];
  const [activeCert, setActiveCert] = useState<LicenseItem | null>(null);

  return (
    <div className="pf-container flex flex-col gap-[72px] pt-12 md:pt-[72px] pf-fade-in">
      {/* 1. COMPETENCIES */}
      <section>
        <SectionTitle title={t.competenciesTitle} as="h1" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">
          {content.competencies.map((item, idx) => (
            <div
              key={`${item.en}-${idx}`}
              className="group h-14 px-6 rounded-full pf-bevel pf-bevel-primary flex items-center gap-3 text-[18px] font-semibold transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--primary-color)] shrink-0 transition-transform duration-200 group-hover:scale-125" />
              <span>{isRtl ? item.fa : item.en}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. EDUCATION TIMELINE */}
      <Reveal>
        <section>
          <SectionTitle title={t.educationTitle} />

          <div className="mt-8 relative" dir="ltr">
            <div className="flex flex-col">
              {content.education.map((item, idx) => {
                const isLast = idx === content.education.length - 1;
                const onRightHalf = isRtl ? idx % 2 === 0 : idx % 2 === 1;

                return (
                  <div
                    key={`${item.degreeEn}-${idx}`}
                    className={`group relative w-full sm:w-1/2 flex flex-col gap-1 ${
                      !isLast ? 'pb-10 sm:pb-12' : ''
                    } ${
                      onRightHalf
                        ? 'sm:ml-auto sm:pl-7 sm:items-start sm:text-left'
                        : 'sm:mr-auto sm:pr-7 sm:items-end sm:text-right'
                    } ${
                      isRtl
                        ? 'pr-7 sm:pr-0 items-end text-right'
                        : 'pl-7 sm:pl-0 items-start text-left'
                    }`}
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
                      {isRtl ? item.degreeFa : item.degreeEn}
                    </span>
                    <div dir={isRtl ? 'rtl' : 'ltr'} className="flex items-center gap-1 text-[16px] opacity-90">
                      <ChevronLeft
                        size={16}
                        className={`text-[var(--primary-color)] shrink-0 ${
                          onRightHalf ? 'sm:rotate-180' : ''
                        }`}
                      />
                      <span>{isRtl ? item.schoolFa : item.schoolEn}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 3. CERTIFICATES & LICENSES */}
      <Reveal>
        <section>
          <SectionTitle title={t.licensesTitle} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
            {content.licenses.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setActiveCert(cert)}
                className="group text-start rounded-[16px] pf-bevel pf-bevel-primary overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden border-b border-[var(--gray-700)] bg-black/20">
                  <img
                    src={safeImageUrl(cert.image)}
                    alt={isRtl ? cert.titleFa : cert.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <h3 className="text-[17px] font-semibold leading-snug">
                    {isRtl ? cert.titleFa : cert.titleEn}
                  </h3>
                  <span className="text-[14px] opacity-75">
                    {isRtl ? cert.issuerFa : cert.issuerEn}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </Reveal>

      <ImageLightbox
        src={activeCert ? safeImageUrl(activeCert.image) : null}
        title={activeCert ? (isRtl ? activeCert.titleFa : activeCert.titleEn) : ''}
        subtitle={activeCert ? (isRtl ? activeCert.issuerFa : activeCert.issuerEn) : undefined}
        onClose={() => setActiveCert(null)}
      />
    </div>
  );
}
