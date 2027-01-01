import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { KSLogo } from '../common/KSLogo';
import { SectionId } from '../../types';
import { PageRoute } from '../../routes/usePortfolioNavigation';
import type { HeroPolarity } from '../hero/heroEditionsModel';
import {
  isTactileSoundEnabled,
  subscribeTactileSound,
  toggleTactileSound,
} from '../../utils/tactileSound';

interface GlobalHeaderProps {
  activeSection: SectionId;
  activeRoute: PageRoute | null;
  isScrolled: boolean;
  isOverHero: boolean;
  heroPolarity: HeroPolarity;
  isProjectsRoute: boolean;
  onPreloadProjects?: () => void;
  onNavigateSection: (section: SectionId) => void;
  onNavigateHome: () => void;
  onOpenProjects: (projectId?: string) => void;
}

interface NavItemDef {
  id: string;
  label: string;
  isRoute?: boolean;
  sectionId?: SectionId;
}

const NAV_ITEMS: NavItemDef[] = [
  { id: 'home', label: 'Home', sectionId: 'home' },
  { id: 'about', label: 'About', sectionId: 'about' },
  { id: 'education', label: 'Education', sectionId: 'education' },
  { id: 'projects', label: 'Projects', sectionId: 'projects' },
  { id: 'certifications', label: 'Certifications', sectionId: 'certifications' },
  { id: 'contact', label: 'Contact', sectionId: 'connect' },
];

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  activeSection,
  activeRoute,
  isScrolled,
  isOverHero,
  heroPolarity,
  isProjectsRoute,
  onPreloadProjects,
  onNavigateSection,
  onNavigateHome,
  onOpenProjects,
}) => {
  const visibleNavItems = NAV_ITEMS;
  const [soundOn, setSoundOn] = useState<boolean>(() => isTactileSoundEnabled());

  useEffect(() => subscribeTactileSound(setSoundOn), []);

  const activeItem = visibleNavItems.find((item) => {
    if (item.isRoute) return isProjectsRoute;
    if (activeRoute === 'experience-archive') return item.sectionId === 'experience';
    if (activeRoute === 'certificates') return item.sectionId === 'certifications';
    return activeRoute === null && activeSection === item.sectionId;
  });

  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeId = activeItem?.id;
    const btn = activeId ? itemRefs.current[activeId] : null;
    if (!btn || btn.offsetWidth === 0) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const width = Math.max(14, Math.round(btn.offsetWidth * 0.42));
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

  const openDrawer = useCallback(() => {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setIsDrawerOpen(false);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 769px)');
    const onDesktop = (e: MediaQueryListEvent) => {
      if (e.matches) closeDrawer();
    };
    mq.addEventListener('change', onDesktop);
    return () => mq.removeEventListener('change', onDesktop);
  }, [closeDrawer]);

  const handleItemClick = (item: NavItemDef, fromDrawer = false) => {
    if (fromDrawer) closeDrawer();
    if (item.isRoute) {
      onOpenProjects();
    } else if (item.sectionId === 'home') {
      onNavigateHome();
    } else if (item.sectionId) {
      onNavigateSection(item.sectionId);
    }
  };

  const [isHiddenByScroll, setIsHiddenByScroll] = useState(false);

  useEffect(() => {
    if (activeRoute !== null || isOverHero) {
      setIsHiddenByScroll(false);
      return;
    }

    let lastY = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const delta = y - lastY;
        if (y <= 80) {
          setIsHiddenByScroll(false);
        } else if (delta > 5) {
          setIsHiddenByScroll(true);
        } else if (delta < -5) {
          setIsHiddenByScroll(false);
        }
        lastY = y;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeRoute, isOverHero]);

  const isHeaderVisible = activeRoute !== null || isOverHero || !isHiddenByScroll || isDrawerOpen;

  useEffect(() => {
    if (!isHeaderVisible) closeDrawer();
  }, [isHeaderVisible, closeDrawer]);

  const surfaceTone =
    activeRoute === null && isOverHero
      ? heroPolarity === 'cream'
        ? 'header-tone-cream'
        : 'header-tone-orange'
      : 'header-tone-lower';

  const logoColor = surfaceTone === 'header-tone-orange' ? '#FFF9F2' : '#141414';

  return (
    <>
      <header
        className={`floating-navbar-wrapper ${surfaceTone} ${
          isScrolled || activeRoute !== null ? 'scrolled' : ''
        } ${isHeaderVisible ? '' : 'is-hidden'}`}
        onFocusCapture={() => setIsHiddenByScroll(false)}
        {...(!isHeaderVisible
          ? ({ 'aria-hidden': true, inert: '' } as React.HTMLAttributes<HTMLElement>)
          : {})}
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
              <KSLogo
                className="ks-brand-logo"
                theme={surfaceTone === 'header-tone-orange' ? 'dark' : 'light'}
                color={logoColor}
                decorative
              />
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
                    onMouseEnter={item.id === 'projects' ? onPreloadProjects : undefined}
                    onFocus={item.id === 'projects' ? onPreloadProjects : undefined}
                    className={`nav-text-link ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? (item.isRoute ? 'page' : 'location') : undefined}
                  >
                    <span className="nav-label-text">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="header-utility-actions">
              <button
                type="button"
                className={`header-icon-btn ${soundOn ? 'is-active' : ''}`}
                onClick={() => toggleTactileSound()}
                aria-label={soundOn ? 'Mute tactile sound effects' : 'Enable tactile sound effects'}
                aria-pressed={soundOn}
                title={soundOn ? 'Tactile Sound: On' : 'Tactile Sound: Off'}
              >
                {soundOn ? (
                  <Volume2 size={15} strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  <VolumeX size={15} strokeWidth={2.2} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                className="mobile-menu-trigger"
                aria-label="Open navigation menu"
                aria-expanded={isDrawerOpen}
                aria-controls="mobile-nav-drawer"
                onClick={openDrawer}
              >
                <Menu size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        className="mobile-nav-drawer"
        aria-label="Site navigation"
        onClose={() => setIsDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeDrawer();
          }
        }}
      >
        <div className="mobile-nav-sheet">
          <div className="mobile-nav-sheet-head">
            <span className="mobile-nav-brand">
              <KSLogo className="mobile-nav-logo" color="#141414" decorative />
            </span>
            <button
              type="button"
              className="mobile-nav-close"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              autoFocus
            >
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          <nav className="mobile-nav-list" aria-label="Mobile">
            {visibleNavItems.map((item, idx) => {
              const isActive = item.id === activeItem?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item, true)}
                  className={`mobile-nav-item ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? (item.isRoute ? 'page' : 'location') : undefined}
                >
                  <span className="mobile-nav-index">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="mobile-nav-label">{item.label}</span>
                  {isActive && <span className="mobile-nav-active-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>

          <div className="mobile-nav-footer">
            <span>Siddartha Kailasa</span>
            <span>Hyderabad, India</span>
          </div>
        </div>
      </dialog>
    </>
  );
};
