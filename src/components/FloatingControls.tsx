import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Palette, Sun } from 'lucide-react';
import { Lang, PALETTE_COLORS, SocialLinkItem, safeHref, safeImageUrl } from '../data/parsfolioData';
import { MaskedIcon } from './MaskedIcon';

interface FloatingControlsProps {
  primaryColor: string;
  onChangeColor: (hex: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  socialLinks: SocialLinkItem[];
}

export function FloatingControls({
  primaryColor,
  onChangeColor,
  isDark,
  onToggleTheme,
  lang,
  onChangeLang,
  socialLinks,
}: FloatingControlsProps) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);
  const paletteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const isRtl = lang === 'fa';

  return (
    <>
      {/* Bottom-Left: Radial 5-Color Palette Switcher + Dark/Light Theme Switch */}
      <div className="fixed bottom-5 left-5 md:bottom-10 md:left-12 z-30 flex flex-col items-start gap-3">
        {/* Radial Palette Picker */}
        <div
          ref={paletteRef}
          className={`relative w-12 h-12 md:w-14 md:h-14 ${paletteOpen ? 'pf-palette-open' : ''}`}
        >
          {PALETTE_COLORS.map((color, idx) => {
            const isSelected = primaryColor.toLowerCase() === color.hex.toLowerCase();
            return (
              <button
                key={color.id}
                type="button"
                aria-label={isRtl ? color.labelFa : color.labelEn}
                title={isRtl ? color.labelFa : color.labelEn}
                onClick={() => {
                  onChangeColor(color.hex);
                  setPaletteOpen(false);
                }}
                style={{ backgroundColor: color.hex }}
                className={`pf-color-swatch pf-swatch-${idx} cursor-pointer border-2 ${
                  isSelected ? 'border-white scale-110' : 'border-transparent hover:scale-110'
                }`}
              />
            );
          })}

          <button
            type="button"
            onClick={() => setPaletteOpen((prev) => !prev)}
            aria-label={isRtl ? 'تغییر رنگ قالب' : 'Change accent color'}
            title={isRtl ? 'تغییر رنگ قالب' : 'Change accent color'}
            className="relative z-10 w-12 h-12 md:w-14 md:h-14 rounded-full pf-bevel flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <Palette
              size={22}
              style={{ color: primaryColor }}
              className={`transition-transform duration-300 ${paletteOpen ? 'rotate-45' : ''}`}
            />
          </button>
        </div>

        {/* Dark / Light Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isRtl ? 'تغییر تم روشن و تیره' : 'Toggle light and dark theme'}
          className="w-[76px] md:w-[80px] h-[42px] md:h-[44px] rounded-full pf-bevel flex items-center justify-between px-2 cursor-pointer transition-transform duration-200 active:scale-95"
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              isDark
                ? 'text-[var(--primary-color)] scale-105'
                : 'text-[var(--gray-300)] opacity-60'
            }`}
          >
            <Moon size={16} fill={isDark ? 'currentColor' : 'none'} />
          </span>
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              !isDark
                ? 'text-[var(--primary-color)] scale-105'
                : 'text-[var(--gray-300)] opacity-60'
            }`}
          >
            <Sun size={16} fill={!isDark ? 'currentColor' : 'none'} />
          </span>
        </button>
      </div>

      {/* Bottom-Right: Language Switcher Pill (FA / EN) */}
      <div
        className="fixed bottom-5 right-5 md:bottom-10 md:right-12 z-30 w-[52px] rounded-full pf-bevel flex flex-col gap-1 p-1"
        role="group"
        aria-label={isRtl ? 'انتخاب زبان' : 'Language selector'}
      >
        <button
          type="button"
          onClick={() => onChangeLang('en')}
          title="English"
          aria-label="Switch to English"
          className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold cursor-pointer transition-all duration-200 ${
            lang === 'en'
              ? 'bg-[var(--gray-700)] text-[var(--primary-color)] border-2 border-[var(--gray-300)]'
              : 'bg-transparent text-[var(--text-color)] opacity-65 hover:opacity-100'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => onChangeLang('fa')}
          title="فارسی"
          aria-label="تغییر زبان به فارسی"
          className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold cursor-pointer transition-all duration-200 ${
            lang === 'fa'
              ? 'bg-[var(--gray-700)] text-[var(--primary-color)] border-2 border-[var(--gray-300)]'
              : 'bg-transparent text-[var(--text-color)] opacity-65 hover:opacity-100'
          }`}
        >
          فا
        </button>
      </div>

      {/* Edge-Docked Pull-Out Social Links Drawer (hidden on very small mobile or when empty) */}
      {socialLinks.length > 0 && (
        <div
          className={`hidden sm:flex fixed top-1/2 -translate-y-1/2 z-30 items-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isRtl
              ? `right-0 flex-row-reverse ${socialOpen ? 'translate-x-0' : 'translate-x-[68px]'}`
              : `left-0 flex-row ${socialOpen ? 'translate-x-0' : '-translate-x-[68px]'}`
          }`}
        >
        {/* Slide-out icon bar */}
        <div
          className={`w-[68px] py-2 flex flex-col items-center justify-center ${
            isRtl
              ? 'rounded-s-2xl pf-bevel-side-rtl'
              : 'rounded-e-2xl pf-bevel-side-ltr'
          }`}
        >
          {socialLinks.map((item, idx) => {
            const href = safeHref(item.href);
            return (
              <a
                key={item.id}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                title={isRtl ? item.labelFa : item.labelEn}
                aria-label={isRtl ? item.labelFa : item.labelEn}
                className={`group w-full h-14 flex items-center justify-center transition-colors ${
                  idx < socialLinks.length - 1 ? 'border-b border-[var(--gray-700)]' : ''
                }`}
              >
                <MaskedIcon
                  src={safeImageUrl(item.icon)}
                  size={26}
                  className="bg-[var(--gray-500)] group-hover:bg-[var(--primary-color)] group-hover:scale-110"
                />
              </a>
            );
          })}
        </div>

        {/* Arrow Toggle Tab */}
        <button
          type="button"
          onClick={() => setSocialOpen((prev) => !prev)}
          aria-label={isRtl ? 'شبکه‌های اجتماعی' : 'Social links'}
          className={`w-10 h-[72px] flex items-center justify-center cursor-pointer text-[var(--primary-color)] transition-transform ${
            isRtl
              ? 'rounded-s-2xl pf-bevel-side-rtl'
              : 'rounded-e-2xl pf-bevel-side-ltr'
          }`}
        >
          {isRtl ? (
            <ChevronLeft
              size={22}
              className={`transition-transform duration-300 ${socialOpen ? 'rotate-180' : ''}`}
            />
          ) : (
            <ChevronRight
              size={22}
              className={`transition-transform duration-300 ${socialOpen ? 'rotate-180' : ''}`}
            />
          )}
        </button>
        </div>
      )}
    </>
  );
}
