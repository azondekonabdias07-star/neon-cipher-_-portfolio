import { useEffect, useMemo, useRef, useState } from 'react';
import { FloatingNav, NavSection } from './components/FloatingNav';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { PortfolioSection, PortfolioTab } from './components/PortfolioSection';
import { PortfolioPage, PortfolioPageRoute } from './components/PortfolioPage';
import { ContactSection } from './components/ContactSection';
import { CVModal, PhotoModal } from './components/Modals';
import { CollagePhoto, CommentItem } from './data/portfolioData';
import {
  PortfolioStoreData,
  loadPortfolioStore,
  savePortfolioStore,
} from './data/portfolioStore';
import {
  Language,
  TRANSLATIONS,
  loadSavedLanguage,
  saveLanguage,
} from './data/i18n';

function routeToHash(route: PortfolioPageRoute | null): string {
  if (!route) return '';
  if (route.kind === 'category') return `#page=${route.tab}`;
  if (route.kind === 'project') return `#page=project:${encodeURIComponent(route.project.id)}`;
  if (route.kind === 'certificate') return `#page=certificate:${encodeURIComponent(route.cert.id)}`;
  return `#page=award:${encodeURIComponent(route.award.id)}`;
}

function parseHashRoute(
  projects: PortfolioStoreData['projects'],
  certificates: PortfolioStoreData['certificates'],
  awards: PortfolioStoreData['awards']
): PortfolioPageRoute | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith('#page=')) return null;
  const value = hash.slice('#page='.length);
  if (value === 'projects' || value === 'certificates' || value === 'awards') {
    return { kind: 'category', tab: value };
  }
  if (value.startsWith('project:')) {
    const id = decodeURIComponent(value.slice('project:'.length));
    const found = projects.find((p) => p.id === id);
    if (found) return { kind: 'project', project: found };
  }
  if (value.startsWith('certificate:')) {
    const id = decodeURIComponent(value.slice('certificate:'.length));
    const found = certificates.find((c) => c.id === id);
    if (found) return { kind: 'certificate', cert: found };
  }
  if (value.startsWith('award:')) {
    const id = decodeURIComponent(value.slice('award:'.length));
    const found = awards.find((a) => a.id === id);
    if (found) return { kind: 'award', award: found };
  }
  return null;
}

export default function App() {
  const [store, setStore] = useState<PortfolioStoreData>(() => loadPortfolioStore());
  const [lang, setLang] = useState<Language>(() => loadSavedLanguage());
  const [isAboutPage, setIsAboutPage] = useState(() => window.location.pathname === '/about');

  // Localized view of all portfolio content
  const localized = useMemo(() => {
    if (lang === 'en') {
      return {
        profile: { ...store.profile, ...store.english.profile },
        education: store.english.education,
        experience: store.english.experience,
        projects: store.english.projects,
        certificates: store.english.certificates,
        awards: store.english.awards,
        photos: store.english.photos,
      };
    }
    return {
      profile: store.profile,
      education: store.education,
      experience: store.experience,
      projects: store.projects,
      certificates: store.certificates,
      awards: store.awards,
      photos: store.photos,
    };
  }, [lang, store]);

  useEffect(() => {
    let active = true;
    const loadSharedContent = async () => {
      try {
        const [portfolioResponse, commentsResponse] = await Promise.all([
          fetch('/api/portfolio'),
          fetch('/api/comments'),
        ]);
        if (!portfolioResponse.ok || !commentsResponse.ok) {
          throw new Error('Le contenu distant n’est pas disponible.');
        }
        const portfolioResult = (await portfolioResponse.json()) as {
          data: Partial<PortfolioStoreData> | null;
        };
        const commentsResult = (await commentsResponse.json()) as {
          comments: CommentItem[];
        };
        if (!active) return;
        setStore((current) => {
          const next = {
            ...current,
            ...(portfolioResult.data ?? {}),
            comments: commentsResult.comments,
          };
          savePortfolioStore(next);
          return next;
        });
      } catch (error) {
        console.warn('Using locally saved portfolio content:', error);
      }
    };
    void loadSharedContent();
    return () => {
      active = false;
    };
  }, []);

  const [pageRoute, setPageRoute] = useState<PortfolioPageRoute | null>(() =>
    parseHashRoute(store.projects, store.certificates, store.awards)
  );
  const pendingSectionRef = useRef<NavSection | null>(null);

  // Keep selected item inside pageRoute in sync when switching language
  const syncedPageRoute = useMemo<PortfolioPageRoute | null>(() => {
    if (!pageRoute) return null;
    if (pageRoute.kind === 'category') return pageRoute;
    if (pageRoute.kind === 'project') {
      const updated = localized.projects.find((p) => p.id === pageRoute.project.id);
      return updated ? { kind: 'project', project: updated } : pageRoute;
    }
    if (pageRoute.kind === 'certificate') {
      const updated = localized.certificates.find((c) => c.id === pageRoute.cert.id);
      return updated ? { kind: 'certificate', cert: updated } : pageRoute;
    }
    const updated = localized.awards.find((a) => a.id === pageRoute.award.id);
    return updated ? { kind: 'award', award: updated } : pageRoute;
  }, [pageRoute, localized]);

  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState<PortfolioTab>('projects');

  // Modals (CV & Collage Photo Lightbox)
  const [cvOpen, setCvOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<CollagePhoto | null>(null);

  const syncedSelectedPhoto = useMemo(() => {
    if (!selectedPhoto) return null;
    return localized.photos.find((p) => p.id === selectedPhoto.id) ?? selectedPhoto;
  }, [selectedPhoto, localized.photos]);

  const updateStore = (next: PortfolioStoreData) => {
    setStore(next);
    savePortfolioStore(next);
  };

  const handleChangeLang = (nextLang: Language) => {
    setLang(nextLang);
    saveLanguage(nextLang);
  };

  // Sync <html lang> and document title
  useEffect(() => {
    document.documentElement.lang = lang;
    const t = TRANSLATIONS[lang];
    if (syncedPageRoute) {
      const suffix =
        syncedPageRoute.kind === 'category'
          ? t.portfolio.tabs[syncedPageRoute.tab]
          : syncedPageRoute.kind === 'project'
            ? syncedPageRoute.project.title
            : syncedPageRoute.kind === 'certificate'
              ? syncedPageRoute.cert.title
              : syncedPageRoute.award.title;
      document.title = `${suffix} · ${localized.profile.fullName} (${localized.profile.displayName})`;
    } else {
      document.title = `${localized.profile.fullName} · ${localized.profile.displayName} | Portfolio`;
    }
  }, [lang, localized.profile.fullName, localized.profile.displayName, syncedPageRoute]);

  // Listen to browser Back/Forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      setPageRoute(
        parseHashRoute(localized.projects, localized.certificates, localized.awards)
      );
    };
    const onPopState = () => {
      setIsAboutPage(window.location.pathname === '/about');
      onHashChange();
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onPopState);
    };
  }, [localized.projects, localized.certificates, localized.awards]);

  const openPageRoute = (route: PortfolioPageRoute) => {
    setPageRoute(route);
    const nextHash = routeToHash(route);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closePageRoute = () => {
    setPageRoute(null);
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.setTimeout(() => {
      document
        .getElementById('portfolio-showcase')
        ?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 40);
  };

  const openAboutPage = () => {
    pendingSectionRef.current = null;
    if (window.location.pathname !== '/about') {
      window.history.pushState(null, '', '/about');
    }
    setPageRoute(null);
    setIsAboutPage(true);
    setActiveSection('about');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    const section = pendingSectionRef.current;
    if (!isAboutPage || !section) return;

    pendingSectionRef.current = null;
    const targetId = section === 'portfolio' ? 'portfolio-showcase' : section;
    window.requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [isAboutPage]);

  const openWelcomePage = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    setPageRoute(null);
    setIsAboutPage(false);
    setActiveSection('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Track active section and light/dark nav theme on scroll
  useEffect(() => {
    if (!isAboutPage || syncedPageRoute) return;
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      const sections: NavSection[] = ['home', 'about', 'portfolio', 'contact'];

      let current: NavSection = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);

      const showcaseEl = document.getElementById('portfolio-showcase');
      if (showcaseEl) {
        const threshold = showcaseEl.offsetTop - window.innerHeight * 0.35;
        setIsLightSurface(window.scrollY + 56 >= threshold);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAboutPage, syncedPageRoute]);

  const scrollToSection = (section: NavSection) => {
    if (section === 'home') {
      if (isAboutPage) {
        openWelcomePage();
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (!isAboutPage) {
      pendingSectionRef.current = section;
      if (window.location.pathname !== '/about') {
        window.history.pushState(null, '', '/about');
      }
      setPageRoute(null);
      setIsAboutPage(true);
      setActiveSection(section);
      return;
    }
    const targetId = section === 'portfolio' ? 'portfolio-showcase' : section;
    const el = document.getElementById(targetId) ?? document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToPortfolio = (tab: PortfolioTab) => {
    setPortfolioTab(tab);
    scrollToSection('portfolio');
  };

  const handleAddComment = async (
    newComment: Omit<CommentItem, 'id' | 'date'>
  ): Promise<CommentItem> => {
    const response = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newComment.name,
        message: newComment.message,
        avatarUrl: newComment.avatarUrl?.startsWith('http') ? newComment.avatarUrl : undefined,
      }),
    });
    const result = (await response.json()) as { comment?: CommentItem; error?: string };
    if (!response.ok || !result.comment) {
      throw new Error(result.error ?? 'Impossible d’enregistrer le commentaire.');
    }
    const entry = result.comment;
    updateStore({ ...store, comments: [entry, ...store.comments] });
    return entry;
  };

  const handleAddMessage = async (msg: {
    name: string;
    email: string;
    message: string;
  }): Promise<void> => {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: msg.name, whatsapp: msg.email, message: msg.message }),
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) {
      throw new Error(result.error ?? 'Impossible d’enregistrer le message.');
    }
    const entry = {
      id: `msg-${Date.now()}`,
      ...msg,
      date: new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      read: false,
    };
    updateStore({ ...store, messages: [entry, ...store.messages] });
  };

  if (syncedPageRoute) {
    return (
      <PortfolioPage
        route={syncedPageRoute}
        profile={localized.profile}
        projects={localized.projects}
        certificates={localized.certificates}
        awards={localized.awards}
        lang={lang}
        onChangeLang={handleChangeLang}
        onBack={closePageRoute}
        onNavigateRoute={openPageRoute}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip">
      <main>
        <FloatingNav
          activeSection={activeSection}
          isLightSurface={isAboutPage && isLightSurface}
          lang={lang}
          onChangeLang={handleChangeLang}
          onNavigate={scrollToSection}
        />

        {isAboutPage ? (
          <>
            <AboutSection
              profile={localized.profile}
              education={localized.education}
              experience={localized.experience}
              projectsCount={localized.projects.length}
              certificatesCount={localized.certificates.length}
              awardsCount={localized.awards.length}
              lang={lang}
              onOpenCV={() => setCvOpen(true)}
              onJumpToPortfolio={handleJumpToPortfolio}
              onOpenCategoryPage={(tab) => openPageRoute({ kind: 'category', tab })}
            />

            <PortfolioSection
              profile={localized.profile}
              projects={localized.projects}
              certificates={localized.certificates}
              awards={localized.awards}
              photos={localized.photos}
              activeTab={portfolioTab}
              lang={lang}
              onTabChange={setPortfolioTab}
              onOpenCategoryPage={(tab) => openPageRoute({ kind: 'category', tab })}
              onSelectProject={(project) => openPageRoute({ kind: 'project', project })}
              onSelectCertificate={(cert) => openPageRoute({ kind: 'certificate', cert })}
              onSelectAward={(award) => openPageRoute({ kind: 'award', award })}
              onSelectPhoto={setSelectedPhoto}
            />

            <ContactSection
              profile={localized.profile}
              lang={lang}
              onAddComment={handleAddComment}
              onAddMessage={handleAddMessage}
            />
          </>
        ) : (
          <HeroSection
            profile={localized.profile}
            lang={lang}
            onExplore={openAboutPage}
          />
        )}
      </main>

      {cvOpen && (
        <CVModal
          profile={localized.profile}
          education={localized.education}
          experience={localized.experience}
          lang={lang}
          onClose={() => setCvOpen(false)}
        />
      )}

      {syncedSelectedPhoto && (
        <PhotoModal
          photo={syncedSelectedPhoto}
          profile={localized.profile}
          lang={lang}
          onClose={() => setSelectedPhoto(null)}
        />
      )}
    </div>
  );
}
