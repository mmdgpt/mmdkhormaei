import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Lang, NAV_ITEMS, PageKey, getNavLabel } from '../data/parsfolioData';

interface HeaderNavProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  lang: Lang;
  navLabels?: Partial<Record<PageKey, string>>;
  brandName?: string;
}

export function HeaderNav({
  activePage,
  onNavigate,
  lang,
  navLabels,
  brandName,
}: HeaderNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const displayBrand = brandName?.trim() || (lang === 'fa' ? 'پارس فولیو' : 'ParsFolio');

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleSelect = (page: PageKey) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-6 md:top-9 z-40 w-full pointer-events-none">
        <div className="pf-container flex justify-center md:block">
          {/* Desktop Floating Glass Pill Navigation */}
          <nav
            aria-label={lang === 'fa' ? 'منوی اصلی' : 'Main navigation'}
            className="hidden md:flex items-center justify-between gap-1.5 h-[72px] p-1.5 rounded-full pf-glass-pill pointer-events-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelect(item.key)}
                  className={`flex-1 h-full px-4 rounded-full text-[16px] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ${
                    isActive
                      ? 'pf-glass-active font-semibold text-[var(--primary-color)]'
                      : 'font-normal text-[var(--text-color)] opacity-85 hover:opacity-100'
                  }`}
                >
                  {getNavLabel(item.key, lang, navLabels)}
                </button>
              );
            })}
          </nav>

          {/* Mobile Trigger Button */}
          <div className="flex md:hidden w-full justify-end pointer-events-auto">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={lang === 'fa' ? 'باز و بسته کردن منو' : 'Toggle menu'}
              className="w-12 h-12 rounded-full pf-glass-pill flex items-center justify-center text-[var(--text-color)] cursor-pointer transition-transform active:scale-95"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            className={`relative z-10 w-[268px] max-w-[82vw] h-full bg-[var(--gray-900)] border-[var(--gray-700)] p-6 flex flex-col gap-2 pf-fade-in ${
              lang === 'fa' ? 'ms-auto border-s' : 'me-auto border-e'
            }`}
          >
            <div className="flex items-center justify-between pb-5 mb-3 border-b border-[var(--gray-700)]">
              <span className="font-semibold text-lg text-[var(--primary-color)] truncate">
                {displayBrand}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={lang === 'fa' ? 'بستن منو' : 'Close menu'}
                className="w-10 h-10 rounded-full pf-bevel flex items-center justify-center text-[var(--text-color)]"
              >
                <X size={20} />
              </button>
            </div>
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelect(item.key)}
                  className={`w-full text-start px-5 py-3 rounded-full text-[16px] cursor-pointer transition-all ${
                    isActive
                      ? 'pf-glass-active font-semibold text-[var(--primary-color)]'
                      : 'text-[var(--text-color)] hover:bg-white/5'
                  }`}
                >
                  {getNavLabel(item.key, lang, navLabels)}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
