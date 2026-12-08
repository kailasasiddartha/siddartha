import React, { useRef, useCallback, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';

interface HeroSectionProps {
  onOpenProjects: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenProjects,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      if (window.scrollY > el.offsetHeight * 0.4) {
        el.style.setProperty('--torch-opacity', '0');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const updateTorch = useCallback((clientX: number, clientY: number) => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.scrollY > el.offsetHeight * 0.4) {
      el.style.setProperty('--torch-opacity', '0');
      return;
    }
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--torch-x', `${clientX - rect.left}px`);
    el.style.setProperty('--torch-y', `${clientY - rect.top}px`);
    el.style.setProperty('--torch-opacity', '1');
  }, []);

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
      className="hero-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
    >
      {/* Torchlight-revealed background setup video */}
      <video
        className="hero-torch-video"
        src="/assets/hero-bg.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      />

      <div className="hero-grid-container">
        <div className="hero-content-col">
          {/* Introductory label: HELLO, I'M */}
          <div className="hero-intro-label">
            {PERSONAL_INFO.greeting}
          </div>

          {/* Main Name: Siddartha Kailasa */}
          <h1 className="hero-headline">
            <span className="hero-name-first">{PERSONAL_INFO.firstName}</span>
            <span className="hero-name-last gradient-text">{PERSONAL_INFO.lastName}</span>
          </h1>

          {/* Tagline */}
          <p className="hero-description">
            {PERSONAL_INFO.tagline}
          </p>

          {/* Primary CTA: Explore My Work */}
          <div className="hero-cta-container">
            <button
              type="button"
              onClick={onOpenProjects}
              className="hero-cta-button"
              aria-label="Explore My Work"
            >
              <span className="hero-cta-label">Explore My Work</span>
              <span className="hero-cta-icon-wrapper">
                <ArrowRight size={20} strokeWidth={2.4} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
