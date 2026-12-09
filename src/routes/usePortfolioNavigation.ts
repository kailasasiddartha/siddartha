import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { SectionId } from '../types';

type Destination = SectionId | 'projects';
const validDestinations: Destination[] = ['home', 'about', 'education', 'experience', 'connect', 'projects'];
const sections: SectionId[] = ['home', 'about', 'education', 'experience', 'connect'];

export const preloadProjectsPage = () => import('../components/projects/ProjectsPage');

function readDestination(): Destination {
  const hash = window.location.hash.slice(1);
  return validDestinations.includes(hash as Destination)
    ? (hash as Destination)
    : 'home';
}

function destinationUrl(destination: Destination) {
  return `${window.location.pathname}${window.location.search}${destination === 'home' ? '' : `#${destination}`}`;
}

export function usePortfolioNavigation() {
  const [location, setLocation] = useState(() => ({ destination: readDestination(), smooth: false }));
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    const destination = readDestination();
    return destination === 'projects' ? 'home' : destination;
  });
  const [isScrolled, setIsScrolled] = useState(false);
  const [focusedProjectId, setFocusedProjectId] = useState<string | null>(null);
  const isProjectsRoute = location.destination === 'projects';
  const navigating = useRef(false);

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
      const routeChanged = (destination === 'projects') !== isProjectsRoute;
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
        setLocation({ destination, smooth: !routeChanged });
        if (destination !== 'projects') {
          setActiveSection(destination);
        }
      }, routeChanged);
    },
    [isProjectsRoute, runViewTransition]
  );

  useEffect(() => {
    const rawHash = window.location.hash.slice(1);
    if (rawHash && !validDestinations.includes(rawHash as Destination)) {
      window.history.replaceState(window.history.state, '', destinationUrl('home'));
    }

    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const onLocationChange = () => {
      navigating.current = true;
      const dest = readDestination();
      const routeChanged = (dest === 'projects') !== isProjectsRoute;
      runViewTransition(() => {
        if (dest !== 'projects') {
          setFocusedProjectId(null);
        }
        setLocation({ destination: dest, smooth: false });
        if (dest !== 'projects') {
          setActiveSection(dest);
        }
      }, routeChanged);
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, [isProjectsRoute, runViewTransition]);

  useEffect(() => {
    navigating.current = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(location.destination);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetTop = target ? target.getBoundingClientRect().top + window.scrollY : 0;
      window.scrollTo({
        top: isProjectsRoute ? 0 : Math.max(0, targetTop),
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
  }, [location, isProjectsRoute]);

  useEffect(() => {
    let frame = 0;
    let settledTimer = 0;
    let currentSection: SectionId = 'home';

    const measure = () => {
      frame = 0;
      const scrolledNow = window.scrollY > 24;
      setIsScrolled((prev) => (prev === scrolledNow ? prev : scrolledNow));

      if (isProjectsRoute || navigating.current) return;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const activationLine = Math.min(window.innerHeight * 0.35, 300);
      currentSection = 'home';
      for (const section of sections) {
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
      if (isProjectsRoute) return;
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
  }, [isProjectsRoute]);

  const navigateSection = useCallback((section: SectionId) => {
    void navigate(section);
  }, [navigate]);
  const openProjects = useCallback((projectId?: string) => {
    void navigate('projects', projectId);
  }, [navigate]);
  const clearFocusedProject = useCallback(() => setFocusedProjectId(null), []);
  const backToHome = useCallback(() => {
    void navigate('home');
  }, [navigate]);

  return {
    activeSection,
    isScrolled,
    isProjectsRoute,
    focusedProjectId,
    clearFocusedProject,
    navigateSection,
    openProjects,
    backToHome,
  };
}
