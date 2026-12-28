import { useState } from 'react';
import { Lang, LicenseItem, SiteContent, safeImageUrl } from '../data/parsfolioData';
import { ImageLightbox } from './Modals';
import { Reveal } from './Reveal';
import { SectionTitle } from './SectionTitle';
import { TimelineList } from './TimelineList';

interface AboutPageProps {
  lang: Lang;
  content: SiteContent;
}

export function AboutPage({ lang, content }: AboutPageProps) {
  const isRtl = lang === 'fa';
  const t = content.siteInfo[lang];
  const [activeCert, setActiveCert] = useState<LicenseItem | null>(null);

  return (
    <div className="pf-container flex flex-col gap-12 sm:gap-[72px] pt-6 sm:pt-12 md:pt-[72px] pf-fade-in">
      {/* 1. COMPETENCIES */}
      <section>
        <SectionTitle title={t.competenciesTitle} as="h1" />

        <div className="grid grid-cols-2 gap-2.5 sm:gap-5 mt-5 sm:mt-8">
          {content.competencies.map((item, idx) => (
            <div
              key={`${item.en}-${idx}`}
              className="group h-11 sm:h-14 px-3.5 sm:px-6 rounded-full pf-bevel pf-bevel-primary flex items-center gap-2 sm:gap-3 text-[13px] sm:text-[18px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 min-w-0"
            >
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[var(--primary-color)] shrink-0 transition-transform duration-200 group-hover:scale-125" />
              <span className="truncate">{isRtl ? item.fa : item.en}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. EDUCATION TIMELINE */}
      <Reveal>
        <section>
          <SectionTitle title={t.educationTitle} />

          <TimelineList
            isRtl={isRtl}
            items={content.education.map((item) => ({
              date: isRtl ? item.dateFa : item.dateEn,
              title: isRtl ? item.degreeFa : item.degreeEn,
              subtitle: isRtl ? item.schoolFa : item.schoolEn,
            }))}
          />
        </section>
      </Reveal>

      {/* 3. CERTIFICATES & LICENSES */}
      <Reveal>
        <section>
          <SectionTitle title={t.licensesTitle} />

          <div className="grid grid-cols-2 gap-3 sm:gap-6 mt-5 sm:mt-8">
            {content.licenses.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setActiveCert(cert)}
                className="group pf-media-card text-start rounded-[12px] sm:rounded-[16px] pf-bevel pf-bevel-primary overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="relative aspect-[4/3] overflow-hidden border-b border-[var(--gray-700)] bg-black/20">
                  <img
                    src={safeImageUrl(cert.image)}
                    alt={isRtl ? cert.titleFa : cert.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-[1.06]"
                  />
                  <span aria-hidden="true" className="pf-media-sheen" />
                </div>
                <div className="p-2.5 sm:p-4 flex flex-col gap-0.5 sm:gap-1">
                  <h3 className="text-[13px] sm:text-[17px] font-semibold leading-snug line-clamp-1">
                    {isRtl ? cert.titleFa : cert.titleEn}
                  </h3>
                  <span className="text-[11px] sm:text-[14px] opacity-75 line-clamp-1">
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
