import { ArrowUpLeft, ArrowUpRight, Users } from 'lucide-react';
import { Lang, SiteContent, TeamMemberItem, safeImageUrl } from '../data/parsfolioData';
import { SectionTitle } from './SectionTitle';

interface MembersPageProps {
  lang: Lang;
  content: SiteContent;
  onOpenMember: (member: TeamMemberItem) => void;
}

export function MembersPage({ lang, content, onOpenMember }: MembersPageProps) {
  const isRtl = lang === 'fa';
  const t = content.siteInfo[lang];
  const members = Array.isArray(content.members) ? content.members : [];
  const heading = t.membersTitle?.trim() || (isRtl ? 'اعضای تیم' : 'Team Members');

  return (
    <div className="pf-container flex flex-col gap-5 sm:gap-8 pt-6 sm:pt-12 md:pt-[72px] pf-fade-in">
      <SectionTitle title={heading} as="h1" />

      {members.length === 0 ? (
        <div className="rounded-[20px] pf-bevel p-10 text-center flex flex-col items-center gap-3 opacity-80">
          <Users size={36} className="text-[var(--primary-color)] opacity-80" />
          <p className="text-[16px]">
            {isRtl
              ? 'هنوز عضوی در این بخش ثبت نشده است.'
              : 'No team members have been added yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 md:gap-6">
          {members.map((member) => {
            const name = isRtl ? member.nameFa : member.nameEn;
            const role = isRtl ? member.roleFa : member.roleEn;
            const imgSrc = safeImageUrl(member.image);

            return (
              <button
                key={member.id}
                type="button"
                onClick={() => onOpenMember(member)}
                aria-label={
                  isRtl ? `مشاهده اطلاعات ${name}` : `View profile of ${name}`
                }
                className="group pf-media-card text-start rounded-[14px] sm:rounded-[18px] bg-[var(--gray-900)] border border-[var(--gray-700)] overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[var(--gray-700)] bg-black/25">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--primary-color)]/60">
                      <Users className="w-9 h-9 sm:w-12 sm:h-12" />
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[var(--primary-color)] opacity-12 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none"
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

                <div className="p-2.5 sm:p-4 flex flex-col gap-0.5 sm:gap-1">
                  <h3 className="text-[14px] sm:text-[17px] md:text-[18px] font-semibold leading-snug line-clamp-1 transition-colors duration-250 group-hover:text-[var(--primary-color)]">
                    {name}
                  </h3>
                  {role && (
                    <span className="text-[11.5px] sm:text-[13.5px] md:text-[14px] font-light opacity-75 leading-relaxed line-clamp-2">
                      {role}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
