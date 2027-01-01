import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CertFilter, ExperienceFilter, SectionId } from '../types';

export type PageRoute = 'experience-archive' | 'certificates';
type Destination = SectionId | PageRoute;

interface ReturnAnchor {
  destination: Destination;
  scrollY: number;
}

interface HistoryEntryMeta {
  portfolioDepth?: number;
  portfolioDest?: Destination;
  portfolioScrollY?: number;
}

const PAGE_ROUTES: PageRoute[] = ['experience-archive', 'certificates'];
const VALID_DESTINATIONS: Destination[] = [
  'home',
  'about',
  'education',
  'projects',
  'certifications',
  'experience',
  'connect',
  'experience-archive',
  'certificates',
];
const SECTIONS: SectionId[] = ['home', 'about', 'education', 'projects', 'certifications', 'connect'];

export const preloadProjectsPage = () => import('../components/projects/ProjectsPage');

function isPageRoute(dest: Destination): dest is PageRoute {
  return PAGE_ROUTES.includes(dest as PageRoute);
}

function readDestination(): Destination {
  const hash = window.location.hash.slice(1);
  return VALID_DESTINATIONS.includes(hash as Destination)
    ? (hash as Destination)
    : 'home';
}

function destinationUrl(destination: Destination) {
  return `${window.location.pathname}${window.location.search}${destination === 'home' ? '' : `#${destination}`}`;
}

function measureVisibleSection(
  cachedElements?: Partial<Record<SectionId, HTMLElement | null>>
): SectionId {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const activationLine = Math.min(window.innerHeight * 0.35, 300);
  let current: SectionId = 'home';

  for (const section of SECTIONS) {
    const element = cachedElements?.[section] ?? document.getElementById(section);
    if (element && element.getBoundingClientRect().top <= activationLine) {
      current = section;
    }
  }

  const connectEl = cachedElements?.connect ?? document.getElementById('connect');
  if (connectEl) {
    const rect = connectEl.getBoundingClientRect();
    if (rect.top <= activationLine || (maxScroll > 0 && window.scrollY >= maxScroll - 32)) {
      current = 'connect';
    }
  }

  return current;
}

export function usePortfolioNavigation() {
  const [location, setLocation] = useState<{ destination: Destination; smooth: boolean }>(() => ({
    destination: readDestination(),
    smooth: false,
  }));
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    const destination = readDestination();
    return isPageRoute(destination) ? 'home' : destination;
  });
  const [isScrolled, setIsScrolled] = useState(false);
  const [focusedProjectId, setFocusedProjectId] = useState<string | null>(null);
  const [returnStack, setReturnStack] = useState<ReturnAnchor[]>([]);

  // Preserve interactive UI state on Experience and Certificates across route switches
  const [experiencePreviewFlippedId, setExperiencePreviewFlippedId] = useState<string | null>(null);
  const [experienceArchiveFlippedId, setExperienceArchiveFlippedId] = useState<string | null>(null);
  const [experienceArchiveFilter, setExperienceArchiveFilter] = useState<ExperienceFilter>('All');
  const [certificatesFilter, setCertificatesFilter] = useState<CertFilter>('All');

  const activeRoute: PageRoute | null = isPageRoute(location.destination)
    ? location.destination
    : null;
  const isProjectsRoute = activeRoute === null && location.destination === 'projects';

  const navigating = useRef(false);
  const pendingScrollYRef = useRef<number | null>(null);
  const pendingReturnRef = useRef<ReturnAnchor | null>(null);
  const returnStackRef = useRef<ReturnAnchor[]>([]);
  const scrollSettledTimerRef = useRef<number>(0);
  const navDepthRef = useRef<number>(
    typeof (window.history.state as HistoryEntryMeta | null)?.portfolioDepth === 'number'
      ? (window.history.state as HistoryEntryMeta).portfolioDepth!
      : 0
  );

  const updateReturnStack = useCallback((updater: (prev: ReturnAnchor[]) => ReturnAnchor[]) => {
    const next = updater(returnStackRef.current);
    returnStackRef.current = next;
    setReturnStack(next);
    return next;
  }, []);

  const runViewTransition = useCallback((update: () => void, routeChanged: boolean) => {
    flushSync(update);
    if (routeChanged) {
      window.requestAnimationFrame(() => {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      });
    }
  }, []);

  const navigate = useCallback(
    async (
      destination: Destination,
      projectId?: string,
      options?: { replace?: boolean; depth?: number }
    ) => {
      const nextIsPage = isPageRoute(destination);
      const currIsPage = activeRoute !== null;
      const routeChanged = nextIsPage !== currIsPage || destination !== location.destination;

      window.clearTimeout(scrollSettledTimerRef.current);

      if (destination === 'projects') {
        try {
          await preloadProjectsPage();
        } catch {
          // Let React.lazy handle module loading if preload fails.
        }
      }

      const url = destinationUrl(destination);
      const currentFullUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const nextDepth =
        typeof options?.depth === 'number'
          ? options.depth
          : options?.replace
            ? navDepthRef.current
            : navDepthRef.current + 1;
      const historyMeta: HistoryEntryMeta = {
        portfolioDepth: nextDepth,
        portfolioDest: destination,
      };

      if (options?.replace) {
        navDepthRef.current = nextDepth;
        window.history.replaceState(historyMeta, '', url);
      } else if (currentFullUrl !== url || nextIsPage) {
        navDepthRef.current = nextDepth;
        window.history.pushState(historyMeta, '', url);
      }

      navigating.current = true;
      runViewTransition(() => {
        setFocusedProjectId(destination === 'projects' && projectId ? projectId : null);
        setLocation({ destination, smooth: !nextIsPage && !currIsPage });
        if (!nextIsPage) {
          setActiveSection(destination);
        }
      }, routeChanged);
    },
    [activeRoute, location.destination, runViewTransition]
  );

  const activeRouteRef = useRef<PageRoute | null>(activeRoute);
  activeRouteRef.current = activeRoute;
  const destinationRef = useRef<Destination>(location.destination);
  destinationRef.current = location.destination;

  useEffect(() => {
    const rawHash = window.location.hash.slice(1);
    const initialDest = readDestination();
    if (rawHash && !VALID_DESTINATIONS.includes(rawHash as Destination)) {
      window.history.replaceState(
        { portfolioDepth: navDepthRef.current, portfolioDest: 'home' } satisfies HistoryEntryMeta,
        '',
        destinationUrl('home')
      );
    } else if (!(window.history.state as HistoryEntryMeta | null)?.portfolioDest) {
      window.history.replaceState(
        {
          ...(typeof window.history.state === 'object' && window.history.state !== null
            ? window.history.state
            : {}),
          portfolioDepth: navDepthRef.current,
          portfolioDest: initialDest,
        } satisfies HistoryEntryMeta,
        '',
        destinationUrl(initialDest)
      );
    }

    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';

    const onLocationChange = () => {
      window.clearTimeout(scrollSettledTimerRef.current);
      navigating.current = true;

      const dest = readDestination();
      const nextIsPage = isPageRoute(dest);
      const currIsPage = activeRouteRef.current !== null;
      const routeChanged = nextIsPage !== currIsPage || dest !== destinationRef.current;

      const state = (window.history.state as HistoryEntryMeta | null) ?? null;
      if (typeof state?.portfolioDepth === 'number') {
        navDepthRef.current = state.portfolioDepth;
      }

      const armedReturn = pendingReturnRef.current;
      pendingReturnRef.current = null;

      const stack = returnStackRef.current;
      const top = stack[stack.length - 1];

      if (armedReturn && armedReturn.destination === dest) {
        pendingScrollYRef.current = armedReturn.scrollY;
        updateReturnStack((prev) => prev.slice(0, -1));
      } else if (top && top.destination === dest) {
        pendingScrollYRef.current = top.scrollY;
        updateReturnStack((prev) => prev.slice(0, -1));
      } else if (typeof state?.portfolioScrollY === 'number') {
        pendingScrollYRef.current = state.portfolioScrollY;
      }

      runViewTransition(() => {
        if (dest !== 'projects') {
          setFocusedProjectId(null);
        }
        if (!nextIsPage) {
          setActiveSection(dest);
        }
        setLocation({ destination: dest, smooth: false });
      }, routeChanged);
    };

    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('popstate', onLocationChange);
    };
  }, [runViewTransition, updateReturnStack]);

  useEffect(() => {
    navigating.current = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let frame2 = 0;

    const unlockAfterScroll = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      navigating.current = false;
    };

    const frame1 = window.requestAnimationFrame(() => {
      const restoredY = pendingScrollYRef.current;
      if (restoredY !== null) {
        const y = Math.max(0, restoredY);
        window.scrollTo({ top: y, behavior: 'instant' });
        frame2 = window.requestAnimationFrame(() => {
          pendingScrollYRef.current = null;
          window.scrollTo({ top: y, behavior: 'instant' });
          timer = setTimeout(unlockAfterScroll, 360);
        });
        return;
      }

      if (activeRoute !== null) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        timer = setTimeout(unlockAfterScroll, 120);
        return;
      }

      const target = document.getElementById(location.destination);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shouldSmooth = location.smooth && !reducedMotion;
      const targetTop = target ? target.getBoundingClientRect().top + window.scrollY : 0;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: shouldSmooth ? 'smooth' : 'instant',
      });
      if (shouldSmooth && 'onscrollend' in window) {
        window.addEventListener('scrollend', unlockAfterScroll, { once: true });
      }
      timer = setTimeout(unlockAfterScroll, shouldSmooth ? 1200 : 140);
    });

    return () => {
      window.cancelAnimationFrame(frame1);
      if (frame2) window.cancelAnimationFrame(frame2);
      if (timer) clearTimeout(timer);
      if ('onscrollend' in window) {
        window.removeEventListener('scrollend', unlockAfterScroll);
      }
    };
  }, [activeRoute, location]);

  useEffect(() => {
    let frame = 0;
    let currentSection: SectionId = 'home';
    const sectionCache: Partial<Record<SectionId, HTMLElement | null>> = {};

    const refreshSectionCache = () => {
      for (const section of SECTIONS) {
        sectionCache[section] = document.getElementById(section);
      }
    };

    const measure = () => {
      frame = 0;
      const scrolledNow = window.scrollY > 24;
      setIsScrolled((prev) => (prev === scrolledNow ? prev : scrolledNow));

      if (activeRoute !== null || navigating.current) return;

      if (SECTIONS.some((s) => !sectionCache[s])) {
        refreshSectionCache();
      }
      currentSection = measureVisibleSection(sectionCache);
      setActiveSection((prev) => (prev === currentSection ? prev : currentSection));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
      if (activeRoute !== null || navigating.current) return;
      window.clearTimeout(scrollSettledTimerRef.current);
      scrollSettledTimerRef.current = window.setTimeout(() => {
        measure();
        if (!navigating.current && activeRoute === null) {
          window.history.replaceState(
            {
              portfolioDepth: navDepthRef.current,
              portfolioDest: currentSection,
              portfolioScrollY: Math.max(0, Math.round(window.scrollY)),
            } satisfies HistoryEntryMeta,
            '',
            destinationUrl(currentSection)
          );
        }
      }, 180);
    };

    const onResize = () => {
      refreshSectionCache();
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    refreshSectionCache();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    const observer = new ResizeObserver(onResize);
    observer.observe(document.documentElement);
    measure();

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(scrollSettledTimerRef.current);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [activeRoute]);

  const navigateSection = useCallback(
    (section: SectionId) => {
      updateReturnStack(() => []);
      void navigate(section);
    },
    [navigate, updateReturnStack]
  );

  const openPage = useCallback(
    (route: PageRoute, projectId?: string) => {
      window.clearTimeout(scrollSettledTimerRef.current);

      const sourceDest: Destination = activeRoute ?? measureVisibleSection();
      const sourceScrollY = Math.max(0, Math.round(window.scrollY));

      if (sourceDest !== route) {
        // Bake the exact origin destination & scroll offset into the current history entry
        // before pushing the target route so browser Back and in-page Back always agree.
        window.history.replaceState(
          {
            portfolioDepth: navDepthRef.current,
            portfolioDest: sourceDest,
            portfolioScrollY: sourceScrollY,
          } satisfies HistoryEntryMeta,
          '',
          destinationUrl(sourceDest)
        );
        updateReturnStack((prev) => [...prev, { destination: sourceDest, scrollY: sourceScrollY }]);
      }

      void navigate(route, projectId);
    },
    [activeRoute, navigate, updateReturnStack]
  );

  const openProjects = useCallback(
    (_projectId?: string) => {
      void navigate('projects');
    },
    [navigate]
  );

  const openExperienceArchive = useCallback(() => {
    openPage('experience-archive');
  }, [openPage]);

  const openCertificates = useCallback(() => {
    openPage('certificates');
  }, [openPage]);

  const clearFocusedProject = useCallback(() => setFocusedProjectId(null), []);

  const backToHome = useCallback(() => {
    updateReturnStack(() => []);
    void navigate('home');
  }, [navigate, updateReturnStack]);

  const backToOrigin = useCallback(() => {
    const stack = returnStackRef.current;
    const top = stack[stack.length - 1];
    if (!top) {
      void navigate('home');
      return;
    }

    const currentState = window.history.state as HistoryEntryMeta | null;
    if (typeof currentState?.portfolioDepth === 'number' && currentState.portfolioDepth > 0) {
      pendingReturnRef.current = top;
      window.history.back();
      return;
    }

    pendingScrollYRef.current = top.scrollY;
    updateReturnStack((prev) => prev.slice(0, -1));
    void navigate(top.destination, undefined, { replace: true });
  }, [navigate, updateReturnStack]);

  return {
    activeSection,
    activeRoute,
    isScrolled,
    isProjectsRoute,
    focusedProjectId,
    returnDestination: returnStack[returnStack.length - 1]?.destination ?? null,
    experiencePreviewFlippedId,
    setExperiencePreviewFlippedId,
    experienceArchiveFlippedId,
    setExperienceArchiveFlippedId,
    experienceArchiveFilter,
    setExperienceArchiveFilter,
    certificatesFilter,
    setCertificatesFilter,
    clearFocusedProject,
    navigateSection,
    openProjects,
    openExperienceArchive,
    openCertificates,
    backToHome,
    backToOrigin,
  };
}
