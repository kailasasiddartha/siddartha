import React, { useRef, useCallback, useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, MousePointer } from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';

interface HeroSectionProps {
  onOpenProjects: (projectId?: string) => void;
  onPreloadProjects?: () => void;
  onScrollToAbout: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenProjects,
  onPreloadProjects,
  onScrollToAbout,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasTorchInteracted, setHasTorchInteracted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncVideoPlayback = () => {
      setReducedMotion(mediaQuery.matches);
      const video = videoRef.current;
      if (!video) return;
      if (mediaQuery.matches) {
        video.pause();
      } else {
        video.play().catch(() => {
          // Autoplay can be blocked by browser policy; muted inline usually succeeds.
        });
      }
    };
    syncVideoPlayback();
    mediaQuery.addEventListener('change', syncVideoPlayback);

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const scrolledPast = window.scrollY > el.offsetHeight * 0.4;
      el.classList.toggle('hero-torch-hidden', scrolledPast);
      if (scrolledPast) {
        el.style.setProperty('--torch-opacity', '0');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      mediaQuery.removeEventListener('change', syncVideoPlayback);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const updateTorch = useCallback((clientX: number, clientY: number) => {
    const el = sectionRef.current;
    if (!el) return;
    if (!hasTorchInteracted) {
      setHasTorchInteracted(true);
    }
    if (window.scrollY > el.offsetHeight * 0.4) {
      el.style.setProperty('--torch-opacity', '0');
      return;
    }
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--torch-x', `${clientX - rect.left}px`);
    el.style.setProperty('--torch-y', `${clientY - rect.top}px`);
    el.style.setProperty('--torch-opacity', '1');
  }, [hasTorchInteracted]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    updateTorch(e.clientX, e.clientY);
  }, [updateTorch]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (touch) updateTorch(touch.clientX, touch.clientY);
  }, [updateTorch]);

  const handleMouseLeave = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    el.style.setProperty('--torch-opacity', '0');
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`hero-section ${hasTorchInteracted ? 'hero-torch-active' : 'hero-torch-idle'}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
    >
      {/* Subtle architectural dot-grid backdrop + soft resting center glow */}
      <div className="hero-dot-grid" aria-hidden="true" />
      <div className="hero-ambient-glow" aria-hidden="true" />

      {/* Torchlight-revealed background setup video */}
      <video
        ref={videoRef}
        className="hero-torch-video"
        src="/assets/hero-bg.mp4"
        poster="/assets/hero-poster.jpg"
        autoPlay={!reducedMotion}
        loop
        muted
        playsInline
        preload={reducedMotion ? 'none' : 'metadata'}
        aria-hidden="true"
      />

      <div className="hero-grid-container">
        <div className="hero-content-col">
          <div className="hero-intro-label">
            {PERSONAL_INFO.greeting}
          </div>

          <h1 className="hero-headline">
            <span className="hero-name-first">{PERSONAL_INFO.firstName}</span>
            <span className="hero-name-last gradient-text">{PERSONAL_INFO.lastName}</span>
          </h1>

          <p className="hero-description">
            {PERSONAL_INFO.tagline}
          </p>

          <div className="hero-cta-container">
            <button
              type="button"
              onClick={() => onOpenProjects()}
              onMouseEnter={onPreloadProjects}
              onFocus={onPreloadProjects}
              className="hero-cta-button"
            >
              <span className="hero-cta-label">Explore My Work</span>
              <span className="hero-cta-icon-wrapper" aria-hidden="true">
                <ArrowRight size={20} strokeWidth={2.4} />
              </span>
            </button>
          </div>

          <div
            className={`hero-torch-hint ${hasTorchInteracted ? 'hidden' : ''}`}
            aria-hidden="true"
          >
            <MousePointer size={12} />
            <span>Move cursor to illuminate</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onScrollToAbout}
        className="hero-scroll-cue"
        aria-label="Scroll to About section"
      >
        <span>Scroll</span>
        <ChevronDown size={15} className="hero-scroll-cue-icon" aria-hidden="true" />
      </button>
    </section>
  );
};
