import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { SectionId } from '../types';

export type PageRoute = 'projects' | 'experience-archive' | 'certificates';
type Destination = SectionId | PageRoute;

const PAGE_ROUTES: PageRoute[] = ['projects', 'experience-archive', 'certificates'];
const VALID_DESTINATIONS: Destination[] = [
  'home',
  'about',
  'education',
  'experience',
  'connect',
  'projects',
  'experience-archive',
  'certificates',
];
const SECTIONS: SectionId[] = ['home', 'about', 'education', 'experience', 'connect'];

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
  const [returnAnchor, setReturnAnchor] = useState<{ destination: Destination; scrollY: number } | null>(null);

  const activeRoute: PageRoute | null = isPageRoute(location.destination)
    ? location.destination
    : null;
  const isProjectsRoute = activeRoute === 'projects';
  const navigating = useRef(false);
  const pendingScrollYRef = useRef<number | null>(null);

  const runViewTransition = useCallback((update: () => void, routeChanged: boolean) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startVT = (document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }).startViewTransition;

    if (routeChanged && startVT && !reducedMotion) {
      const transition = startVT.call(document, () => {
        flushSync(update);
      });
      transition.finished.catch(() => {}).finally(() => {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      });
    } else {
      update();
      if (routeChanged) {
        window.requestAnimationFrame(() => {
          document.getElementById('main-content')?.focus({ preventScroll: true });
        });
      }
    }
  }, []);

  const navigate = useCallback(
    async (destination: Destination, projectId?: string) => {
      const nextIsPage = isPageRoute(destination);
      const currIsPage = activeRoute !== null;
      const routeChanged = nextIsPage !== currIsPage || destination !== location.destination;

      if (destination === 'projects') {
        try {
          await preloadProjectsPage();
        } catch {
          // Let React.lazy handle module loading if preload fails.
        }
      }

      const url = destinationUrl(destination);
      if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== url) {
        window.history.pushState(null, '', url);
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

  useEffect(() => {
    const rawHash = window.location.hash.slice(1);
    if (rawHash && !VALID_DESTINATIONS.includes(rawHash as Destination)) {
      window.history.replaceState(window.history.state, '', destinationUrl('home'));
    }

    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const onLocationChange = () => {
      navigating.current = true;
      const dest = readDestination();
      const nextIsPage = isPageRoute(dest);
      const currIsPage = activeRoute !== null;
      const routeChanged = nextIsPage !== currIsPage || dest !== location.destination;

      if (currIsPage && returnAnchor && returnAnchor.destination === dest) {
        pendingScrollYRef.current = returnAnchor.scrollY;
      }

      runViewTransition(() => {
        if (dest !== 'projects') {
          setFocusedProjectId(null);
        }
        if (!nextIsPage) {
          setReturnAnchor(null);
          setActiveSection(dest);
        }
        setLocation({ destination: dest, smooth: false });
      }, routeChanged);
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, [activeRoute, location.destination, returnAnchor, runViewTransition]);

  useEffect(() => {
    navigating.current = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const frame = window.requestAnimationFrame(() => {
      const restoredY = pendingScrollYRef.current;
      if (restoredY !== null) {
        pendingScrollYRef.current = null;
        window.scrollTo({ top: Math.max(0, restoredY), behavior: 'instant' });
        timer = setTimeout(() => {
          navigating.current = false;
        }, 50);
        return;
      }

      if (activeRoute !== null) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        timer = setTimeout(() => {
          navigating.current = false;
        }, 50);
        return;
      }

      const target = document.getElementById(location.destination);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetTop = target ? target.getBoundingClientRect().top + window.scrollY : 0;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: location.smooth && !reducedMotion ? 'smooth' : 'instant',
      });
      timer = setTimeout(() => {
        navigating.current = false;
      }, location.smooth && !reducedMotion ? 700 : 50);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [activeRoute, location]);

  useEffect(() => {
    let frame = 0;
    let settledTimer = 0;
    let currentSection: SectionId = 'home';

    const measure = () => {
      frame = 0;
      const scrolledNow = window.scrollY > 24;
      setIsScrolled((prev) => (prev === scrolledNow ? prev : scrolledNow));

      if (activeRoute !== null || navigating.current) return;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const activationLine = Math.min(window.innerHeight * 0.35, 300);
      currentSection = 'home';
      for (const section of SECTIONS) {
        const element = document.getElementById(section);
        if (element && element.getBoundingClientRect().top <= activationLine) {
          currentSection = section;
        }
      }
      const connectEl = document.getElementById('connect');
      if (connectEl) {
        const rect = connectEl.getBoundingClientRect();
        if (rect.top <= activationLine || (maxScroll > 0 && window.scrollY >= maxScroll - 32)) {
          currentSection = 'connect';
        }
      }
      setActiveSection((prev) => (prev === currentSection ? prev : currentSection));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
      if (activeRoute !== null) return;
      window.clearTimeout(settledTimer);
      settledTimer = window.setTimeout(() => {
        measure();
        if (!navigating.current) {
          window.history.replaceState(window.history.state, '', destinationUrl(currentSection));
        }
      }, 180);
    };
    const onResize = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const observer = new ResizeObserver(onResize);
    observer.observe(document.documentElement);
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settledTimer);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [activeRoute]);

  const navigateSection = useCallback(
    (section: SectionId) => {
      setReturnAnchor(null);
      void navigate(section);
    },
    [navigate]
  );

  const openPage = useCallback(
    (route: PageRoute, projectId?: string) => {
      const sourceDest: Destination = activeRoute ?? activeSection;
      if (sourceDest !== route) {
        setReturnAnchor({ destination: sourceDest, scrollY: window.scrollY });
      }
      void navigate(route, projectId);
    },
    [activeRoute, activeSection, navigate]
  );

  const openProjects = useCallback(
    (projectId?: string) => {
      openPage('projects', projectId);
    },
    [openPage]
  );

  const openExperienceArchive = useCallback(() => {
    openPage('experience-archive');
  }, [openPage]);

  const openCertificates = useCallback(() => {
    openPage('certificates');
  }, [openPage]);

  const clearFocusedProject = useCallback(() => setFocusedProjectId(null), []);

  const backToHome = useCallback(() => {
    setReturnAnchor(null);
    void navigate('home');
  }, [navigate]);

  const backToOrigin = useCallback(() => {
    if (returnAnchor) {
      const target = returnAnchor;
      pendingScrollYRef.current = target.scrollY;
      setReturnAnchor(null);
      void navigate(target.destination);
    } else {
      void navigate('home');
    }
  }, [navigate, returnAnchor]);

  return {
    activeSection,
    activeRoute,
    isScrolled,
    isProjectsRoute,
    focusedProjectId,
    returnDestination: returnAnchor?.destination ?? null,
    clearFocusedProject,
    navigateSection,
    openProjects,
    openExperienceArchive,
    openCertificates,
    backToHome,
    backToOrigin,
  };
}
