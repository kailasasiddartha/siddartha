import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import { GlobalHeader } from './components/navigation/GlobalHeader';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ProjectsShelfSection } from './components/sections/ProjectsShelfSection';
import { EducationSection } from './components/sections/EducationSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { CertificatesSection } from './components/sections/CertificatesSection';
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

  useInteractiveChrome(activeRoute ?? 'home');

  useEffect(() => {
    setQuickProject(null);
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
        isProjectsRoute={isProjectsRoute}
        onPreloadProjects={() => void preloadProjectsPage()}
        onNavigateSection={handleNavigateSection}
        onNavigateHome={handleBackToHome}
        onOpenProjects={handleOpenOrInspectProjects}
      />

      {activeRoute === 'experience-archive' ? (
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
          <ProjectsShelfSection onOpenProjects={handleOpenOrInspectProjects} />
          <EducationSection onOpenProjects={handleOpenOrInspectProjects} />
          <Suspense fallback={null}>
            <ProjectsPage
              embedded
              onBackToHome={handleBackToOrigin}
              onDiscussProject={handleDiscussProject}
            />
          </Suspense>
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

      <ProjectDetailDialog
        project={quickProject}
        onClose={() => setQuickProject(null)}
        onDiscussProject={(project) => {
          setQuickProject(null);
          handleDiscussProject(project);
        }}
      />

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
