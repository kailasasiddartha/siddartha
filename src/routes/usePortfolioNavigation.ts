import { useCallback, useEffect, useRef, useState } from 'react';
import { SectionId } from '../types';

type Destination = SectionId | 'projects';
const validDestinations: Destination[] = ['home', 'about', 'education', 'experience', 'connect', 'projects'];
const sections: SectionId[] = ['home', 'about', 'education', 'experience', 'connect'];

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
    if (destination === 'projects') return 'home';
    return destination;
  });
  const [scrollProgress, setScrollProgress] = useState(0);
  const isProjectsRoute = location.destination === 'projects';
  const navigating = useRef(false);

  const navigate = useCallback((destination: Destination) => {
    const url = destinationUrl(destination);
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== url) {
      window.history.pushState(null, '', url);
    }
    navigating.current = true;
    setLocation({ destination, smooth: true });
    if (destination !== 'projects') {
      setActiveSection(destination);
    }
  }, []);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const onLocationChange = () => {
      navigating.current = true;
      const dest = readDestination();
      setLocation({ destination: dest, smooth: false });
      if (dest !== 'projects') {
        setActiveSection(dest);
      }
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  // Wait until the destination view is committed, rather than guessing with a timeout.
  useEffect(() => {
    navigating.current = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(location.destination);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const navOffset = target?.id === 'home' || isProjectsRoute ? 0 : 80;
      window.scrollTo({
        top: isProjectsRoute ? 0 : Math.max(0, (target?.offsetTop ?? 0) - navOffset),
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
    if (isProjectsRoute) return;
    let frame = 0;
    let settledTimer = 0;
    let currentSection: SectionId = activeSection;

    const measure = () => {
      frame = 0;
      if (navigating.current) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      setScrollProgress(progress);
      const activationLine = Math.min(window.innerHeight * 0.35, 300);
      currentSection = 'home';
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element && element.getBoundingClientRect().top <= activationLine) currentSection = section;
      }
      const connectEl = document.getElementById('connect');
      if (connectEl) {
        const rect = connectEl.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.7 || (maxScroll > 0 && window.scrollY >= maxScroll - 50)) {
          currentSection = 'connect';
        }
      }
      setActiveSection(currentSection);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
      window.clearTimeout(settledTimer);
      settledTimer = window.setTimeout(() => {
        measure();
        // Scroll updates replace the current entry; clicks alone add history entries.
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

  const navigateSection = useCallback((section: SectionId) => navigate(section), [navigate]);
  const openProjects = useCallback(() => navigate('projects'), [navigate]);
  const backToHome = useCallback(() => navigate('home'), [navigate]);

  return { activeSection, scrollProgress, isProjectsRoute, navigateSection, openProjects, backToHome };
}
