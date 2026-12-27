import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminPanel } from './components/AdminPanel';
import { ArticlesPage } from './components/ArticlesPage';
import { ContactPage } from './components/ContactPage';
import { DotBackground } from './components/DotBackground';
import { FloatingControls } from './components/FloatingControls';
import { GalleryPage } from './components/GalleryPage';
import { HeaderNav } from './components/HeaderNav';
import { HomePage } from './components/HomePage';
import { ArticleModal, ProjectModal } from './components/Modals';
import {
  ArticleItem,
  DEFAULT_SITE_CONTENT,
  Lang,
  PALETTE_COLORS,
  PageKey,
  ProjectItem,
  SiteContent,
} from './data/parsfolioData';

const DEFAULT_COLOR = PALETTE_COLORS[0].hex;

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname.startsWith('admin.') ||
    window.location.pathname === '/admin' ||
    window.location.pathname.startsWith('/admin/') ||
    window.location.hash === '#admin'
  );
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminLocation());
  const [activePage, setActivePage] = useState<PageKey>('home');
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('pf-theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [primaryColor, setPrimaryColor] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('pf-color');
      const allowed = PALETTE_COLORS.some((c) => c.hex === saved);
      return saved && allowed ? saved : DEFAULT_COLOR;
    } catch {
      return DEFAULT_COLOR;
    }
  });

  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('pf-lang');
      return saved === 'en' ? 'en' : 'fa';
    } catch {
      return 'fa';
    }
  });

  // Load persisted site content from backend
  useEffect(() => {
    let cancelled = false;
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SiteContent | null) => {
        if (!cancelled && data?.siteInfo?.fa && data?.siteInfo?.en) {
          setContent(data);
        }
      })
      .catch(() => {
        // Keep bundled defaults if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Listen to browser back/forward for SPA /admin routing
  useEffect(() => {
    const onRouteChange = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark-theme');
      root.classList.remove('light-theme');
    } else {
      root.classList.remove('dark-theme');
      root.classList.add('light-theme');
    }
    try {
      localStorage.setItem('pf-theme', isDark ? 'dark' : 'light');
    } catch {}
  }, [isDark]);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', primaryColor);
    try {
      localStorage.setItem('pf-color', primaryColor);
    } catch {}
  }, [primaryColor]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    root.lang = lang === 'fa' ? 'fa-IR' : 'en-GB';
    try {
      localStorage.setItem('pf-lang', lang);
    } catch {}
  }, [lang]);

  const handleNavigate = (page: PageKey) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdmin = () => {
    if (!window.location.hostname.startsWith('admin.')) {
      window.history.pushState({}, '', '/admin');
    }
    setIsAdminRoute(true);
    window.scrollTo({ top: 0 });
  };

  const exitAdmin = () => {
    if (window.location.pathname.startsWith('/admin') || window.location.hash === '#admin') {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0 });
  };

  const t = content.siteInfo[lang];

  return (
    <div className="relative min-h-screen flex flex-col">
      <DotBackground isDark={isDark} />

      <div className="relative z-10 flex flex-col min-h-screen">
        {isAdminRoute ? (
          <AdminPanel
            lang={lang}
            content={content}
            onContentSaved={setContent}
            onExitAdmin={exitAdmin}
          />
        ) : (
          <>
            <HeaderNav activePage={activePage} onNavigate={handleNavigate} lang={lang} />

            <main className="flex-1">
              {activePage === 'home' && (
                <HomePage
                  lang={lang}
                  content={content}
                  onNavigate={handleNavigate}
                  onOpenArticle={setSelectedArticle}
                />
              )}
              {activePage === 'about' && <AboutPage lang={lang} content={content} />}
              {activePage === 'gallery' && (
                <GalleryPage
                  lang={lang}
                  content={content}
                  onOpenProject={setSelectedProject}
                />
              )}
              {activePage === 'articles' && (
                <ArticlesPage
                  lang={lang}
                  content={content}
                  onOpenArticle={setSelectedArticle}
                />
              )}
              {activePage === 'contact' && <ContactPage lang={lang} content={content} />}
            </main>

            <footer className="pf-container mt-[72px] pb-24 sm:pb-12">
              <div className="py-5 border-t border-[var(--gray-700)] flex flex-wrap items-center justify-center gap-3 text-[14px] opacity-75">
                <span>{t.footerText}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={openAdmin}
                  className="hover:text-[var(--primary-color)] transition-colors cursor-pointer"
                >
                  {lang === 'fa' ? 'پنل مدیریت' : 'Admin'}
                </button>
              </div>
            </footer>
          </>
        )}
      </div>

      <FloatingControls
        primaryColor={primaryColor}
        onChangeColor={setPrimaryColor}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        lang={lang}
        onChangeLang={setLang}
        socialLinks={content.socialLinks}
      />

      {!isAdminRoute && (
        <>
          <ProjectModal
            project={selectedProject}
            lang={lang}
            strings={t}
            onClose={() => setSelectedProject(null)}
          />
          <ArticleModal
            article={selectedArticle}
            lang={lang}
            strings={t}
            onClose={() => setSelectedArticle(null)}
          />
        </>
      )}
    </div>
  );
}
