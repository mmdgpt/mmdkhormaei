interface SectionTitleProps {
  title: string;
  as?: 'h1' | 'h2';
}

export function SectionTitle({ title, as = 'h2' }: SectionTitleProps) {
  const Tag = as;
  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <Tag className="text-[19px] sm:text-[24px] font-semibold text-[var(--primary-color)] whitespace-nowrap shrink-0">
        {title}
      </Tag>
      <div className="h-[2px] flex-1 bg-[var(--gray-700)] rounded-[2px]" />
    </div>
  );
}
