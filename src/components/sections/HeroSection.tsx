import React, { useRef, useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, Settings2 } from 'lucide-react';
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
  const screenRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isTvOn, setIsTvOn] = useState(true);
  const [isTorchOn, setIsTorchOn] = useState(true);
  const [tvIntensity, setTvIntensity] = useState(80);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const torchRafRef = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsHeroVisible(entry.isIntersecting);
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isTvOn && isHeroVisible && !reducedMotion) {
      video.play().catch(() => {
        // Ignore autoplay restrictions
      });
    } else {
      video.pause();
    }
  }, [isTvOn, isHeroVisible, reducedMotion]);

  useEffect(() => {
    return () => {
      if (torchRafRef.current !== null) {
        cancelAnimationFrame(torchRafRef.current);
      }
    };
  }, []);

  const updateTvTorch = useCallback((clientX: number, clientY: number) => {
    const el = screenRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--tv-torch-x', `${xPct}%`);
    el.style.setProperty('--tv-torch-y', `${yPct}%`);
  }, []);

  const handleScreenPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isTorchOn) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      if (torchRafRef.current !== null) return;
      torchRafRef.current = requestAnimationFrame(() => {
        torchRafRef.current = null;
        updateTvTorch(clientX, clientY);
      });
    },
    [isTorchOn, updateTvTorch]
  );

  const handleIntensityWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 6 : -6;
    setTvIntensity((prev) => Math.max(25, Math.min(140, prev + delta)));
  };

  const brightnessVal = (0.45 + (tvIntensity / 100) * 0.75).toFixed(2);
  const glowOpacity = (0.12 + (tvIntensity / 140) * 0.35).toFixed(2);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="hero-section hero-viewfinder-section"
    >
      {/* Subtle 4-corner registration marks on the orange canvas */}
      <span className="hero-reg-mark hrm-tl" aria-hidden="true" />
      <span className="hero-reg-mark hrm-tr" aria-hidden="true" />
      <span className="hero-reg-mark hrm-bl" aria-hidden="true" />
      <span className="hero-reg-mark hrm-br" aria-hidden="true" />

      <div className="hero-vf-grid">
        {/* Left Column: Bold Name, Bio Spec & Dual CTAs */}
        <div className="hero-vf-left">
          <h1 className="hero-vf-headline">
            <span className="hero-vf-first">{PERSONAL_INFO.firstName.toUpperCase()}</span>
            <span className="hero-vf-last">{PERSONAL_INFO.lastName.toUpperCase()}</span>
          </h1>

          <p className="hero-vf-desc">
            Building practical technology through systems curiosity and empirical experimentation.
          </p>

          <div className="hero-vf-meta">
            SOFTWARE ENGINEER · B.TECH CSE (AI &amp; ML) · GDGoC LEAD · 2025–2029
          </div>

          <div className="hero-vf-actions">
            <button
              type="button"
              onClick={() => onOpenProjects()}
              onMouseEnter={onPreloadProjects}
              onFocus={onPreloadProjects}
              className="hero-vf-btn-primary"
            >
              <span>ENTER VIEWPORT</span>
              <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
            </button>

            <div className="hero-vf-spec-col">
              <button
                type="button"
                onClick={onScrollToAbout}
                className="hero-vf-btn-secondary"
              >
                <span>EXPLORE SPEC</span>
                <Settings2 size={14} aria-hidden="true" />
              </button>
              <span className="hero-vf-coord">COORD // 17.48° N, 78.36° E</span>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Braun Viewfinder MK-02 CRT TV */}
        <div className="hero-vf-right">
          <div className="vf-chassis">
            {/* 4 Corner Screws */}
            <span className="vf-screw vfs-tl" aria-hidden="true" />
            <span className="vf-screw vfs-tr" aria-hidden="true" />
            <span className="vf-screw vfs-bl" aria-hidden="true" />
            <span className="vf-screw vfs-br" aria-hidden="true" />

            {/* Top Bezel Telemetry */}
            <div className="vf-top-bar">
              <span className="vf-model">VIEWFINDER // MK-02</span>
              <span className={`vf-rec-badge ${isTvOn ? 'is-on' : ''}`}>
                <span className="vf-rec-dot" aria-hidden="true" />
                <span>{isTvOn ? 'REC' : 'OFF'}</span>
              </span>
              <span className="vf-fov">FIELD OF VIEW: 35mm</span>
            </div>

            {/* Middle Row: Left Ruler + CRT Screen + Right Ruler */}
            <div className="vf-middle-row">
              <div className="vf-ruler vf-ruler-left" aria-hidden="true">
                <span>35mm</span>
                <span>50mm</span>
                <span>85mm</span>
              </div>

              <div
                ref={screenRef}
                className={`vf-crt-bezel ${isTvOn ? 'is-on' : 'is-off'} ${
                  isTorchOn ? 'is-torch' : ''
                }`}
                style={
                  {
                    '--tv-brightness': brightnessVal,
                    '--tv-glow-opacity': glowOpacity,
                  } as React.CSSProperties
                }
                onPointerMove={handleScreenPointerMove}
              >
                <div className="vf-crt-screen">
                  <video
                    ref={videoRef}
                    className="vf-crt-video"
                    src="/assets/hero-bg.mp4"
                    poster="/assets/hero-poster.jpg"
                    autoPlay={!reducedMotion}
                    loop
                    muted
                    playsInline
                    preload={reducedMotion ? 'none' : 'metadata'}
                  />

                  {/* Torchlight Mask Overlay (when 2nd button TORCH is ON) */}
                  {isTvOn && isTorchOn && <div className="vf-torch-overlay" aria-hidden="true" />}

                  {/* CRT Scanlines + Glass Sheen */}
                  <div className="vf-crt-scanlines" aria-hidden="true" />

                  {/* Standby Overlay when 1st button TV is OFF */}
                  {!isTvOn && (
                    <div className="vf-standby-screen">
                      <span className="vf-standby-line" />
                      <span className="vf-standby-label">STANDBY · PRESS TV TO START</span>
                    </div>
                  )}

                  {/* Viewfinder Camera HUD */}
                  <div className="vf-hud" aria-hidden="true">
                    <span className="vf-hud-stats">
                      F1.8 &nbsp;|&nbsp; 1/125 &nbsp;|&nbsp; ISO {Math.round(tvIntensity * 2.5)}
                    </span>
                    <span className="vf-hud-reticle" />
                    <span className="vf-hud-corner vhc-tl" />
                    <span className="vf-hud-corner vhc-tr" />
                    <span className="vf-hud-corner vhc-bl" />
                    <span className="vf-hud-corner vhc-br" />
                  </div>
                </div>
              </div>

              <div className="vf-ruler vf-ruler-right" aria-hidden="true">
                <span>35mm</span>
                <span>50mm</span>
                <span>65mm</span>
              </div>
            </div>

            {/* Bottom Control Strip: 1st = TV Power, 2nd = Torchlight, 3rd = Intensity Slider */}
            <div className="vf-bottom-controls">
              {/* 1st Control: Starts/Stops the TV (and enables torchlight when turned ON) */}
              <div className="vf-ctrl-group">
                <span className="vf-ctrl-label">TV</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isTvOn}
                  aria-label="Toggle TV power"
                  onClick={() =>
                    setIsTvOn((prev) => {
                      const next = !prev;
                      setIsTorchOn(next);
                      return next;
                    })
                  }
                  className={`vf-toggle-switch ${isTvOn ? 'is-active' : ''}`}
                >
                  <span className="vf-toggle-knob" />
                </button>
                <span className="vf-ctrl-sub">{isTvOn ? 'ON' : 'OFF'}</span>
              </div>

              {/* 2nd Control: Turns ON/OFF the Torchlight Effect for the TV */}
              <div className="vf-ctrl-group">
                <span className="vf-ctrl-label">TORCH</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isTorchOn}
                  aria-label="Toggle TV torchlight effect"
                  onClick={() => setIsTorchOn((prev) => !prev)}
                  className={`vf-toggle-switch ${isTorchOn ? 'is-active' : ''}`}
                >
                  <span className="vf-toggle-knob" />
                </button>
                <span className="vf-ctrl-sub">{isTorchOn ? 'ON' : 'OFF'}</span>
              </div>

              {/* 3rd Control: Scroll / Slider for TV Intensity */}
              <div
                className="vf-ctrl-group vf-intensity-group"
                onWheel={handleIntensityWheel}
                title="Drag or scroll to adjust TV intensity"
              >
                <span className="vf-ctrl-label">INTENSITY</span>
                <input
                  type="range"
                  min={25}
                  max={140}
                  value={tvIntensity}
                  aria-label="TV intensity"
                  onChange={(e) => setTvIntensity(Number(e.target.value))}
                  className="vf-intensity-slider"
                />
                <span className="vf-ctrl-sub">{tvIntensity}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onScrollToAbout}
        aria-label="Scroll down to About section"
        className="hero-scroll-btn"
      >
        <ChevronDown size={28} />
      </button>
    </section>
  );
};
