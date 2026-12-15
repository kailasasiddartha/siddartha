import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import { GlobalHeader } from './components/navigation/GlobalHeader';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { EducationSection } from './components/sections/EducationSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ConnectHint, ConnectSection } from './components/sections/ConnectSection';
import { preloadProjectsPage, usePortfolioNavigation } from './routes/usePortfolioNavigation';
import { useInteractiveChrome } from './hooks/useInteractiveChrome';
import { PERSONAL_INFO, PROJECTS_DATA } from './config/portfolioData';
import { ProjectItem } from './types';
import { ProjectDetailDialog } from './components/projects/ProjectDetailDialog';

const ProjectsPage = lazy(preloadProjectsPage);
const CertificatesPage = lazy(() => import('./components/sections/CertificatesPage'));

export const App: React.FC = () => {
  const {
    activeSection,
    activeRoute,
    isScrolled,
    isProjectsRoute,
    focusedProjectId,
    returnDestination,
    experiencePreviewFlippedId,
    setExperiencePreviewFlippedId,
    experienceArchiveFlippedId,
    setExperienceArchiveFlippedId,
    experienceArchiveFilter,
    setExperienceArchiveFilter,
    certificatesFilter,
    setCertificatesFilter,
    clearFocusedProject,
    navigateSection: handleNavigateSection,
    openProjects: handleOpenProjects,
    openExperienceArchive: handleOpenExperienceArchive,
    openCertificates: handleOpenCertificates,
    backToHome: handleBackToHome,
    backToOrigin: handleBackToOrigin,
  } = usePortfolioNavigation();

  const [connectHint, setConnectHint] = useState<ConnectHint | null>(null);
  const [quickProject, setQuickProject] = useState<ProjectItem | null>(null);

  useInteractiveChrome(activeRoute ?? 'home');

  useEffect(() => {
    setQuickProject(null);
  }, [activeRoute]);

  const handleOpenOrInspectProjects = useCallback(
    (projectId?: string) => {
      if (projectId && activeRoute !== 'projects') {
        const match = PROJECTS_DATA.find((p) => p.id === projectId);
        if (match) {
          setQuickProject(match);
          return;
        }
      }
      handleOpenProjects(projectId);
    },
    [activeRoute, handleOpenProjects]
  );

  const handleDiscussProject = useCallback(
    (project: ProjectItem) => {
      const area =
        project.category.includes('AI') || project.category.includes('Data')
          ? 'AI & Agentic Prototypes'
          : project.category.includes('Systems')
            ? 'Systems & Security'
            : 'Full-Stack Web Apps';
      setConnectHint({ area, projectTitle: project.title });
      handleNavigateSection('connect');
    },
    [handleNavigateSection]
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('sk_portfolio_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Storage can be blocked by browser privacy settings.
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme);
    }
    try {
      localStorage.setItem('sk_portfolio_theme', theme);
    } catch {
      // Ignore storage errors under strict privacy settings.
    }
  }, [theme]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'sk_portfolio_theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (activeRoute === 'projects') {
      document.title = 'Projects — Siddartha Kailasa';
    } else if (activeRoute === 'experience-archive') {
      document.title = 'Experience & Field Reports — Siddartha Kailasa';
    } else if (activeRoute === 'certificates') {
      document.title = 'Certificates — Siddartha Kailasa';
    } else {
      document.title = 'Siddartha Kailasa — Portfolio';
    }
  }, [activeRoute]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <GlobalHeader
        activeSection={activeSection}
        activeRoute={activeRoute}
        isScrolled={isScrolled}
        isProjectsRoute={isProjectsRoute}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onPreloadProjects={() => void preloadProjectsPage()}
        onNavigateSection={handleNavigateSection}
        onNavigateHome={handleBackToHome}
        onOpenProjects={handleOpenOrInspectProjects}
      />

      {activeRoute === 'projects' ? (
        <main id="main-content" tabIndex={-1} className="main-content">
          <Suspense fallback={<div className="projects-loading-fallback">Loading showcase...</div>}>
            <ProjectsPage
              focusedProjectId={focusedProjectId}
              returnDestination={returnDestination}
              onClearFocusedProject={clearFocusedProject}
              onBackToHome={handleBackToOrigin}
              onDiscussProject={handleDiscussProject}
            />
          </Suspense>
        </main>
      ) : activeRoute === 'experience-archive' ? (
        <main id="main-content" tabIndex={-1} className="main-content">
          <ExperienceSection
            mode="full"
            flippedId={experienceArchiveFlippedId}
            onFlippedIdChange={setExperienceArchiveFlippedId}
            activeFilter={experienceArchiveFilter}
            onActiveFilterChange={setExperienceArchiveFilter}
            onOpenProjects={handleOpenOrInspectProjects}
            onBack={handleBackToOrigin}
          />
        </main>
      ) : activeRoute === 'certificates' ? (
        <main id="main-content" tabIndex={-1} className="main-content">
          <Suspense fallback={<div className="projects-loading-fallback">Loading certificates...</div>}>
            <CertificatesPage
              activeFilter={certificatesFilter}
              onActiveFilterChange={setCertificatesFilter}
              onBack={handleBackToOrigin}
              onOpenProjects={handleOpenOrInspectProjects}
            />
          </Suspense>
        </main>
      ) : (
        <main id="main-content" tabIndex={-1} className="main-content">
          <HeroSection
            onOpenProjects={handleOpenOrInspectProjects}
            onPreloadProjects={() => void preloadProjectsPage()}
            onScrollToAbout={() => handleNavigateSection('about')}
          />
          <AboutSection onOpenProjects={handleOpenOrInspectProjects} />
          <EducationSection
            onOpenProjects={handleOpenOrInspectProjects}
            onOpenCertificates={handleOpenCertificates}
          />
          <ExperienceSection
            mode="preview"
            flippedId={experiencePreviewFlippedId}
            onFlippedIdChange={setExperiencePreviewFlippedId}
            onOpenProjects={handleOpenOrInspectProjects}
            onOpenAllExperience={handleOpenExperienceArchive}
          />
          <ConnectSection
            connectHint={connectHint}
            onClearConnectHint={() => setConnectHint(null)}
            theme={theme}
          />
        </main>
      )}

      {activeRoute !== 'projects' && (
        <ProjectDetailDialog
          project={quickProject}
          onClose={() => setQuickProject(null)}
          onDiscussProject={(project) => {
            setQuickProject(null);
            handleDiscussProject(project);
          }}
        />
      )}

      <footer className="site-footer">
        <div className="site-footer-inner">
          <p className="site-footer-copy">
            © {new Date().getFullYear()} {PERSONAL_INFO.name}
          </p>
          <div className="site-footer-links">
            <a
              href={PERSONAL_INFO.contact.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href={PERSONAL_INFO.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            {isProjectsRoute ? (
              <button type="button" onClick={handleBackToHome} className="site-footer-btn">
                Home
              </button>
            ) : (
              <button type="button" onClick={() => handleOpenProjects()} className="site-footer-btn">
                Projects
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
              }}
              className="site-footer-btn"
            >
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
