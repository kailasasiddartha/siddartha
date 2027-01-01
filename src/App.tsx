import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import { GlobalHeader } from './components/navigation/GlobalHeader';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ProjectsShelfSection } from './components/sections/ProjectsShelfSection';
import { EducationSection } from './components/sections/EducationSection';
import { CertificatesSection } from './components/sections/CertificatesSection';
import { ConnectHint, ConnectSection } from './components/sections/ConnectSection';
import { preloadProjectsPage, usePortfolioNavigation } from './routes/usePortfolioNavigation';
import { useInteractiveChrome } from './hooks/useInteractiveChrome';
import { PERSONAL_INFO, PROJECTS_DATA } from './config/portfolioData';
import { ProjectItem } from './types';
import type { HeroPolarity } from './components/hero/heroEditionsModel';

const ProjectsPage = lazy(preloadProjectsPage);
const CertificatesPage = lazy(() => import('./components/sections/CertificatesPage'));
const ExperienceSection = lazy(() => import('./components/sections/ExperienceSection'));
const ProjectDetailDialog = lazy(() =>
  import('./components/projects/ProjectDetailDialog').then((m) => ({
    default: m.ProjectDetailDialog,
  }))
);

export const App: React.FC = () => {
  const {
    activeSection,
    activeRoute,
    isScrolled,
    isProjectsRoute,
    experienceArchiveFlippedId,
    setExperienceArchiveFlippedId,
    experienceArchiveFilter,
    setExperienceArchiveFilter,
    certificatesFilter,
    setCertificatesFilter,
    navigateSection: handleNavigateSection,
    backToHome: handleBackToHome,
    backToOrigin: handleBackToOrigin,
  } = usePortfolioNavigation();

  const [connectHint, setConnectHint] = useState<ConnectHint | null>(null);
  const [quickProject, setQuickProject] = useState<ProjectItem | null>(null);
  const [heroPolarity, setHeroPolarity] = useState<HeroPolarity>('cream');
  const [isOverHero, setIsOverHero] = useState<boolean>(true);
  const projectsSentinelRef = React.useRef<HTMLDivElement>(null);
  const [shouldMountProjects, setShouldMountProjects] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.hash === '#projects'
  );

  useEffect(() => {
    if (shouldMountProjects || activeRoute !== null) return;
    if (activeSection === 'projects') {
      setShouldMountProjects(true);
      return;
    }
    const el = projectsSentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMountProjects(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountProjects(true);
          observer.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeRoute, activeSection, shouldMountProjects]);

  useInteractiveChrome(activeRoute ?? 'home');

  useEffect(() => {
    setQuickProject(null);
  }, [activeRoute]);

  useEffect(() => {
    if (activeRoute !== null) {
      setIsOverHero(false);
      return;
    }

    const heroEl = document.getElementById('home');
    if (!heroEl) {
      setIsOverHero(false);
      return;
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsOverHero(entry.isIntersecting);
          }
        },
        { rootMargin: '-82px 0px 0px 0px', threshold: 0 }
      );
      observer.observe(heroEl);
      return () => observer.disconnect();
    }

    let frame = 0;
    const updateHeroOverlap = () => {
      frame = 0;
      setIsOverHero(heroEl.getBoundingClientRect().bottom > 82);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeroOverlap);
    };

    updateHeroOverlap();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [activeRoute]);

  const handleOpenOrInspectProjects = useCallback(
    (projectId?: string) => {
      if (projectId) {
        const match = PROJECTS_DATA.find((p) => p.id === projectId);
        if (match) {
          setQuickProject(match);
          return;
        }
      }
      handleNavigateSection('projects');
    },
    [handleNavigateSection]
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

  const handleCloseQuickProject = useCallback(() => {
    setQuickProject(null);
  }, []);

  const handleDiscussQuickProject = useCallback(
    (project: ProjectItem) => {
      setQuickProject(null);
      handleDiscussProject(project);
    },
    [handleDiscussProject]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', 'light');
    }
  }, []);

  useEffect(() => {
    if (activeRoute === 'experience-archive') {
      document.title = 'Experience & Field Reports — Siddartha Kailasa';
    } else if (activeRoute === 'certificates') {
      document.title = 'Certificates — Siddartha Kailasa';
    } else {
      document.title = 'Siddartha Kailasa — Portfolio';
    }
  }, [activeRoute]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <GlobalHeader
        activeSection={activeSection}
        activeRoute={activeRoute}
        isScrolled={isScrolled}
        isOverHero={isOverHero}
        heroPolarity={heroPolarity}
        isProjectsRoute={isProjectsRoute}
        onPreloadProjects={() => void preloadProjectsPage()}
        onNavigateSection={handleNavigateSection}
        onNavigateHome={handleBackToHome}
        onOpenProjects={handleOpenOrInspectProjects}
      />

      {activeRoute === 'experience-archive' ? (
        <main id="main-content" tabIndex={-1} className="main-content">
          <Suspense fallback={<div className="projects-loading-fallback">Loading field reports...</div>}>
            <ExperienceSection
              mode="full"
              flippedId={experienceArchiveFlippedId}
              onFlippedIdChange={setExperienceArchiveFlippedId}
              activeFilter={experienceArchiveFilter}
              onActiveFilterChange={setExperienceArchiveFilter}
              onOpenProjects={handleOpenOrInspectProjects}
              onBack={handleBackToOrigin}
            />
          </Suspense>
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
            onNavigateSection={handleNavigateSection}
            onPolarityChange={setHeroPolarity}
          />
          <AboutSection onOpenProjects={handleOpenOrInspectProjects} />
          <ProjectsShelfSection onOpenProjects={handleOpenOrInspectProjects} />
          <EducationSection onOpenProjects={handleOpenOrInspectProjects} />
          <div ref={projectsSentinelRef}>
            {shouldMountProjects ? (
              <Suspense
                fallback={
                  <section
                    id="projects"
                    className="portfolio-section"
                    style={{ minHeight: '720px' }}
                    aria-hidden="true"
                  />
                }
              >
                <ProjectsPage
                  embedded
                  onBackToHome={handleBackToOrigin}
                  onDiscussProject={handleDiscussProject}
                />
              </Suspense>
            ) : (
              <section
                id="projects"
                className="portfolio-section"
                style={{ minHeight: '720px' }}
                aria-hidden="true"
              />
            )}
          </div>
          <CertificatesSection
            id="certifications"
            onOpenProjects={handleOpenOrInspectProjects}
          />
          <ConnectSection
            connectHint={connectHint}
            onClearConnectHint={() => setConnectHint(null)}
            theme="light"
          />
        </main>
      )}

      {quickProject && (
        <Suspense fallback={null}>
          <ProjectDetailDialog
            project={quickProject}
            onClose={handleCloseQuickProject}
            onDiscussProject={handleDiscussQuickProject}
          />
        </Suspense>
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
            {activeSection === 'projects' && activeRoute === null ? (
              <button type="button" onClick={handleBackToHome} className="site-footer-btn">
                Home
              </button>
            ) : (
              <button type="button" onClick={() => handleOpenOrInspectProjects()} className="site-footer-btn">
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
