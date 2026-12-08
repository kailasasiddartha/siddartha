import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { KSLogo } from '../common/KSLogo';
import { SectionId } from '../../types';

interface GlobalHeaderProps {
  activeSection: SectionId;
  isProjectsRoute: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigateSection: (section: SectionId) => void;
  onNavigateHome: () => void;
  onOpenProjects: () => void;
}

interface NavItemDef {
  id: string;
  label: string;
  color: string;
  indicatorWidth: number;
  isRoute?: boolean;
  sectionId?: SectionId;
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  activeSection,
  isProjectsRoute,
  theme,
  onToggleTheme,
  onNavigateSection,
  onNavigateHome,
  onOpenProjects,
}) => {
  // Visual structure:
  // KS LOGO                         [ Home  About  Education  Contact  Projects  Theme ]
  // Assigned distinct indicator colors:
  // - Home: Red (#E03628)
  // - About: Pink (#F06292)
  // - Education: Orange (#FF8C00)
  // - Contact: Blue (#0284C7)
  // - Projects: Violet Purple (#8B5CF6)
  const navItems: NavItemDef[] = [
    { id: 'home', label: 'Home', color: 'var(--color-red)', indicatorWidth: 14, sectionId: 'home' },
    { id: 'about', label: 'About', color: 'var(--color-green)', indicatorWidth: 15, sectionId: 'about' },
    { id: 'education', label: 'Education', color: 'var(--color-yellow)', indicatorWidth: 24, sectionId: 'education' },
    { id: 'contact', label: 'Contact', color: 'var(--color-blue)', indicatorWidth: 19, sectionId: 'connect' },
    { id: 'projects', label: 'Projects', color: 'var(--color-green)', indicatorWidth: 20, isRoute: true },
  ];

  // Route-aware conditional visibility:
  // Projects must NOT appear in the navigation bar when the Home page is active.
  const isHomeActive = !isProjectsRoute && activeSection === 'home';

  const visibleNavItems = navItems.filter((item) => {
    if (item.isRoute && isHomeActive) {
      return false;
    }
    return true;
  });

  const handleItemClick = (item: NavItemDef) => {
    if (item.isRoute) {
      onOpenProjects();
    } else if (item.sectionId === 'home') {
      onNavigateHome();
    } else if (item.sectionId) {
      onNavigateSection(item.sectionId);
    }
  };

  return (
    <header className="floating-navbar-wrapper" role="banner">
      <div className="floating-navbar-inner">
        {/* Left: Prominently sized KS Monogram Brand Logo */}
        <div className="floating-logo-area">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            aria-label="Siddartha Kailasa Home"
            className="floating-logo-link"
          >
            <KSLogo
              className="ks-brand-logo"
              theme={theme}
            />
          </a>
        </div>

        {/* Independent floating navigation links directly on page background */}
        <nav
          className="floating-nav-layout"
          aria-label="Main Navigation"
        >
          {visibleNavItems.map((item) => {
            const isActive = item.isRoute
              ? isProjectsRoute
              : !isProjectsRoute && (
                  activeSection === item.sectionId ||
                  (item.sectionId === 'education' && activeSection === 'experience')
                );

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item)}
                className={`nav-text-link nav-${item.id} ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`Navigate to ${item.label}`}
              >
                <span className="nav-label-text">{item.label}</span>
                {/* 
                  Small Rectangular Colored Active Indicator:
                  - Approximately 1/3 of the corresponding label width
                  - Equal thickness (2.5px) for all indicators
                  - Centered directly beneath label
                  - Strictly visible when active
                */}
                <span
                  className="nav-colored-underline"
                  style={{
                    backgroundColor: item.color,
                    width: `${item.indicatorWidth}px`,
                  }}
                  aria-hidden="true"
                />
              </button>
            );
          })}

          {/* Theme Toggle at the end of the floating items */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="floating-theme-toggle"
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={2.2} />
            ) : (
              <Moon size={16} strokeWidth={2.2} />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
