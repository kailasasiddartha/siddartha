import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { KSLogo } from '../common/KSLogo';
import { SectionId } from '../../types';
import { PageRoute } from '../../routes/usePortfolioNavigation';

interface GlobalHeaderProps {
  activeSection: SectionId;
  activeRoute: PageRoute | null;
  isScrolled: boolean;
  isProjectsRoute: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onPreloadProjects?: () => void;
  onNavigateSection: (section: SectionId) => void;
  onNavigateHome: () => void;
  onOpenProjects: (projectId?: string) => void;
}

interface NavItemDef {
  id: string;
  label: string;
  color: string;
  isRoute?: boolean;
  sectionId?: SectionId;
}

const NAV_ITEMS: NavItemDef[] = [
  { id: 'home', label: 'Home', color: 'var(--text-primary)', sectionId: 'home' },
  { id: 'about', label: 'About', color: 'var(--color-green)', sectionId: 'about' },
  { id: 'education', label: 'Education', color: 'var(--color-yellow)', sectionId: 'education' },
  { id: 'experience', label: 'Experience', color: 'var(--color-red)', sectionId: 'experience' },
  { id: 'contact', label: 'Contact', color: 'var(--color-blue)', sectionId: 'connect' },
  { id: 'projects', label: 'Projects', color: 'var(--color-green)', isRoute: true },
];

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  activeSection,
  activeRoute,
  isScrolled,
  isProjectsRoute,
  theme,
  onToggleTheme,
  onPreloadProjects,
  onNavigateSection,
  onNavigateHome,
  onOpenProjects,
}) => {
  const isHomeActive = activeRoute === null && activeSection === 'home';
  const visibleNavItems = NAV_ITEMS.filter((item) => !(item.isRoute && isHomeActive));

  const activeItem = visibleNavItems.find((item) => {
    if (item.isRoute) return isProjectsRoute;
    if (activeRoute === 'experience-archive') return item.sectionId === 'experience';
    if (activeRoute === 'certificates') return item.sectionId === 'education';
    return activeRoute === null && activeSection === item.sectionId;
  });

  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeId = activeItem?.id;
    const btn = activeId ? itemRefs.current[activeId] : null;
    if (!btn) return;
    const width = Math.max(12, Math.round(btn.offsetWidth * 0.36));
    const left = btn.offsetLeft + (btn.offsetWidth - width) / 2;
    setIndicator((prev) =>
      prev.ready && prev.left === left && prev.width === width
        ? prev
        : { left, width, ready: true }
    );
  }, [activeItem?.id]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator, visibleNavItems.length]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(navEl);
    window.addEventListener('resize', updateIndicator);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) updateIndicator();
    });
    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener('resize', updateIndicator);
    };
  }, [updateIndicator]);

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
    <header
      className={`floating-navbar-wrapper ${isScrolled || activeRoute !== null ? 'scrolled' : ''}`}
      role="banner"
    >
      {activeRoute === null && <div className="scroll-progress-bar" aria-hidden="true" />}

      <div className="floating-navbar-inner">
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
            <KSLogo className="ks-brand-logo" theme={theme} />
          </a>
        </div>

        <div className="floating-nav-controls">
          <nav ref={navRef} className="floating-nav-layout" aria-label="Main">
            <span
              className="nav-gliding-indicator"
              aria-hidden="true"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                backgroundColor: activeItem?.color ?? 'var(--text-primary)',
                opacity: indicator.ready ? 1 : 0,
              }}
            />

            {visibleNavItems.map((item) => {
              const isActive = item.id === activeItem?.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  onMouseEnter={item.isRoute ? onPreloadProjects : undefined}
                  onFocus={item.isRoute ? onPreloadProjects : undefined}
                  className={`nav-text-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? (item.isRoute ? 'page' : 'location') : undefined}
                >
                  <span className="nav-label-text">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="floating-theme-toggle"
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
