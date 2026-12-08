import React, { useState, useEffect, useCallback } from 'react';
import { GlobalHeader } from './components/navigation/GlobalHeader';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { EducationSection } from './components/sections/EducationSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ConnectSection } from './components/sections/ConnectSection';
import { ProjectsPage } from './components/projects/ProjectsPage';
import { usePortfolioNavigation } from './routes/usePortfolioNavigation';

export const App: React.FC = () => {
  const {
    activeSection,
    isProjectsRoute,
    navigateSection: handleNavigateSection,
    openProjects: handleOpenProjects,
    backToHome: handleBackToHome,
  } = usePortfolioNavigation();

  // Complete Light & Dark Theme management with persistence
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('sk_portfolio_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Storage can be blocked by browser privacy settings.
    }
    return 'light'; // Default to light theme as specified
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sk_portfolio_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        transition: 'background-color 0.3s ease, color 0.3s ease',
      }}
    >
      {/* 
        Minimal Redesigned Floating Navigation
        - Noticeably larger KS brand logo on left
        - Independent floating nav buttons on right (no shared pill)
        - Short horizontal rectangular active indicator line (~1/3 text width, 4 distinct colors)
        - Projects nav hidden on Home, visible on secondary pages, active on Projects
        - Sun/Moon theme toggle
      */}
      <GlobalHeader
        activeSection={activeSection}
        isProjectsRoute={isProjectsRoute}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigateSection={handleNavigateSection}
        onNavigateHome={handleBackToHome}
        onOpenProjects={handleOpenProjects}
      />

      {/* Main View Router */}
      {isProjectsRoute ? (
        <ProjectsPage onBackToHome={handleBackToHome} />
      ) : (
        <main style={{ position: 'relative', zIndex: 2 }}>
          {/* 
            Hero / Home Section:
            Hosts the 3D scene exclusively when isHomeActive is true.
            When scrolling to About, Education, or Connect, the 3D scene is cleanly unmounted.
          */}
          <HeroSection
            onOpenProjects={handleOpenProjects}
          />
          <AboutSection />
          <EducationSection />
          <ExperienceSection />
          <ConnectSection />
        </main>
      )}
    </div>
  );
};

export default App;
