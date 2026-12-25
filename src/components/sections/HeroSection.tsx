import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';
import { SectionId } from '../../types';
import {
  HERO_EDITIONS,
  getHeroEdition,
  nextHeroEditionIndex,
  resolveEditionFromScrollProgress,
  scrollProgressForEdition,
  type HeroHorizonItem,
  type HeroPolarity,
  type HeroTileSpec,
} from '../hero/heroEditionsModel';
import { HeroCenterEmblem } from '../hero/HeroCenterEmblem';
import { playTactileSound } from '../../utils/tactileSound';

interface HeroSectionProps {
  onOpenProjects: (projectId?: string) => void;
  onPreloadProjects?: () => void;
  onScrollToAbout: () => void;
  onNavigateSection: (section: SectionId) => void;
  onPolarityChange?: (polarity: HeroPolarity) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenProjects,
  onPreloadProjects,
  onScrollToAbout,
  onNavigateSection,
  onPolarityChange,
}) => {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tileCentersRef = useRef<Array<{ cx: number; cy: number } | null>>([]);
  const stageRectRef = useRef<{ left: number; top: number } | null>(null);
  const pointerRafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const activeEditionRef = useRef<number>(0);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [editionIndex, setEditionIndex] = useState<number>(0);
  const [flashKey, setFlashKey] = useState<number>(0);
  const [isPressing, setIsPressing] = useState<boolean>(false);
  const [isSnapping, setIsSnapping] = useState<boolean>(false);
  const [transitionKey, setTransitionKey] = useState<number>(0);

  const edition = getHeroEdition(editionIndex);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        clearScheduledTimers();
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [clearScheduledTimers]);

  useEffect(() => {
    onPolarityChange?.(edition.polarity);
  }, [edition.polarity, onPolarityChange]);

  const applyEditionTransition = useCallback(
    (nextIndex: number) => {
      const target = getHeroEdition(nextIndex);
      if (target.index === activeEditionRef.current) return;

      const prevId = getHeroEdition(activeEditionRef.current).id;
      activeEditionRef.current = target.index;
      tileRefs.current = [];

      if (reducedMotion) {
        setEditionIndex(target.index);
        return;
      }

      clearScheduledTimers();
      setTransitionKey((k) => k + 1);

      if (prevId === 'ink-plate' || target.id === 'ink-plate') {
        setIsPressing(true);
        setEditionIndex(target.index);
        schedule(() => setIsPressing(false), 300);
        return;
      }

      if (prevId === 'shutter-snap' || target.id === 'shutter-snap') {
        setIsSnapping(true);
        setFlashKey((k) => k + 1);
        playTactileSound('shutter');
        setEditionIndex(target.index);
        schedule(() => setIsSnapping(false), 320);
        return;
      }

      setIsPressing(true);
      setEditionIndex(target.index);
      schedule(() => setIsPressing(false), 260);
    },
    [clearScheduledTimers, reducedMotion, schedule]
  );

  // Scroll-driven 4-page chapter switcher inside the sticky hero scroll track
  useEffect(() => {
    if (reducedMotion) return;

    const syncFromScroll = () => {
      rafRef.current = null;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable));

      stage.style.setProperty('--hero-scroll-progress', rawProgress.toFixed(4));

      const nextIndex = resolveEditionFromScrollProgress(rawProgress);
      if (nextIndex !== activeEditionRef.current) {
        applyEditionTransition(nextIndex);
      }
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyEditionTransition, reducedMotion]);

  const scrollToEdition = useCallback(
    (targetIdx: number) => {
      const target = getHeroEdition(targetIdx);
      if (reducedMotion) {
        applyEditionTransition(target.index);
        return;
      }

      const track = trackRef.current;
      if (!track) {
        applyEditionTransition(target.index);
        return;
      }

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
      const targetTop = trackTop + scrollable * scrollProgressForEdition(target.index);
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    },
    [applyEditionTransition, reducedMotion]
  );

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
        pointerRafRef.current = null;
      }
    };
  }, [clearScheduledTimers]);

  // Cache stage & tile centers on layout changes so pointermove never forces layout reads
  const measureTileCenters = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) {
      stageRectRef.current = null;
      tileCentersRef.current = [];
      return;
    }
    const rect = stage.getBoundingClientRect();
    stageRectRef.current = { left: rect.left, top: rect.top };
    tileCentersRef.current = tileRefs.current.map((tile) => {
      if (!tile) return null;
      const tr = tile.getBoundingClientRect();
      return {
        cx: tr.left - rect.left + tr.width / 2,
        cy: tr.top - rect.top + tr.height / 2,
      };
    });
  }, []);

  useEffect(() => {
    stageRectRef.current = null;
    tileCentersRef.current = [];
    const onResize = () => {
      stageRectRef.current = null;
      tileCentersRef.current = [];
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [edition.id, transitionKey]);

  const handleCycleNext = useCallback(() => {
    if (editionIndex >= HERO_EDITIONS.length - 1) {
      onScrollToAbout();
      return;
    }
    scrollToEdition(nextHeroEditionIndex(editionIndex, 1));
  }, [editionIndex, onScrollToAbout, scrollToEdition]);

  // Tactile magnetic spring nudge on desktop mouse move (rAF-batched, zero per-move reflows)
  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      pointerPosRef.current = { clientX: e.clientX, clientY: e.clientY };
      if (pointerRafRef.current !== null) return;

      pointerRafRef.current = window.requestAnimationFrame(() => {
        pointerRafRef.current = null;
        const pos = pointerPosRef.current;
        if (!pos) return;
        if (!stageRectRef.current || tileCentersRef.current.length !== tileRefs.current.length) {
          measureTileCenters();
        }
        const rect = stageRectRef.current;
        if (!rect) return;

        const px = pos.clientX - rect.left;
        const py = pos.clientY - rect.top;
        const radius = edition.id === 'gravity-typeset' ? 210 : 155;
        const strength = edition.id === 'gravity-typeset' ? 14 : 7;
        const centers = tileCentersRef.current;

        tileRefs.current.forEach((tile, idx) => {
          const center = centers[idx];
          if (!tile || !center) return;
          const dx = px - center.cx;
          const dy = py - center.cy;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const pull = (1 - dist / radius) * strength;
            const tx = (-dx / (dist || 1)) * pull;
            const ty = (-dy / (dist || 1)) * pull;
            const rot = Math.max(-7, Math.min(7, dx / 28));
            tile.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
          } else if (tile.style.transform) {
            tile.style.transform = '';
          }
        });
      });
    },
    [edition.id, measureTileCenters, reducedMotion]
  );

  const handleStagePointerLeave = useCallback(() => {
    if (pointerRafRef.current !== null) {
      window.cancelAnimationFrame(pointerRafRef.current);
      pointerRafRef.current = null;
    }
    pointerPosRef.current = null;
    tileRefs.current.forEach((tile) => {
      if (tile && tile.style.transform) tile.style.transform = '';
    });
  }, []);

  const handleHorizonAction = useCallback(
    (item: HeroHorizonItem) => {
      if (item.projectId) {
        onOpenProjects(item.projectId);
      } else if (item.sectionId) {
        onNavigateSection(item.sectionId);
      }
    },
    [onNavigateSection, onOpenProjects]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) {
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToEdition(nextHeroEditionIndex(editionIndex, 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToEdition(nextHeroEditionIndex(editionIndex, -1));
    }
  };

  let tileSlotCounter = 0;
  const renderMoldedTile = (spec: HeroTileSpec, keyPrefix: string) => {
    const slot = tileSlotCounter++;
    const cutClass =
      edition.cutoutPaper && spec.cutVariant !== undefined
        ? `cut-variant-${spec.cutVariant}`
        : '';
    return (
      <div
        key={`${edition.id}-${transitionKey}-${keyPrefix}-${slot}`}
        ref={(el) => {
          tileRefs.current[slot] = el;
        }}
        className="hero-molded-tile-wrap"
      >
        <span
          className={`hero-molded-tile tone-${spec.tone} anim-${edition.id} ${cutClass}`}
          style={
            {
              '--tile-idx': slot,
              '--tile-tilt': `${spec.tilt}deg`,
            } as React.CSSProperties
          }
        >
          {spec.char}
        </span>
      </div>
    );
  };

  return (
    <section
      id="home"
      ref={trackRef}
      className="hero-scroll-track"
      aria-label="Siddartha Kailasa 4-page scroll-driven portfolio showcase"
    >
      <div
        ref={stageRef}
        className={`hero-section hero-press-banner polarity-${edition.polarity} edition-${edition.id} ${
          edition.cutoutPaper ? 'is-cutout-name' : ''
        }`}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        onKeyDown={handleKeyDown}
      >
        {/* Tactile cotton-paper grain overlay */}
        <div className="hero-paper-grain" aria-hidden="true" />

        {/* Page 02: Subtle diagonal architectural paper creases */}
        {edition.id === 'origami-fold' && (
          <div className="hero-origami-creases" aria-hidden="true" />
        )}

        {/* Page 03: Crisp 35mm contact-sheet registration border */}
        {edition.id === 'shutter-snap' && (
          <div className="hero-shutter-frame" aria-hidden="true">
            <span className="hero-shutter-code hero-shutter-code-left">
              FRAME 03A // SIDDARTHA KAILASA
            </span>
            <span className="hero-shutter-code hero-shutter-code-right">
              17.48° N · 78.36° E · DEVELOPER
            </span>
          </div>
        )}

        {/* 1/125s Mechanical Shutter Exposure Flash */}
        {flashKey > 0 && (
          <div
            key={`flash-${flashKey}`}
            className="hero-shutter-flash"
            aria-hidden="true"
          />
        )}

        {/* Right-Edge 4-Page Scroll Chapter Rail */}
        <div className="hero-chapter-rail" aria-hidden="true">
          <div className="hero-chapter-track">
            <span className="hero-chapter-fill" />
          </div>
          <span className="hero-chapter-count">{edition.code} / 04</span>
        </div>

        {/* Main Centered Editorial Composition */}
        <div className="hero-press-stage">
          <div className="hero-wordmark-block">
            {edition.handwrittenNote && (
              <div className="hero-handwritten-margin">{edition.handwrittenNote}</div>
            )}

            <h1 className="hero-sr-headline visually-hidden">
              {PERSONAL_INFO.name} — {edition.wordLabel}
            </h1>

            {/* Editorial Wordmark Lockup with Center Illustration / Emblem */}
            <div className="hero-split-lockup" aria-hidden="false">
              {edition.cutoutPaper && (
                <>
                  <span className="hero-cutout-cross hero-cutout-cross-tl" aria-hidden="true" />
                  <span className="hero-cutout-cross hero-cutout-cross-br" aria-hidden="true" />
                </>
              )}

              <div className="hero-side-stack hero-side-left" aria-hidden="true">
                {edition.leftRows.map((row, rowIdx) => (
                  <div key={`lr-${rowIdx}`} className="hero-letter-row">
                    {row.map((spec, colIdx) =>
                      renderMoldedTile(spec, `l-${rowIdx}-${colIdx}`)
                    )}
                  </div>
                ))}
              </div>

              <HeroCenterEmblem
                editionId={edition.id}
                isPressing={isPressing}
                isSnapping={isSnapping}
                onActivate={handleCycleNext}
                ariaLabel={`Page ${edition.code} ${edition.wordLabel}: ${edition.centerHint}`}
              />

              <div className="hero-side-stack hero-side-right" aria-hidden="true">
                {edition.rightRows.map((row, rowIdx) => (
                  <div key={`rr-${rowIdx}`} className="hero-letter-row">
                    {row.map((spec, colIdx) =>
                      renderMoldedTile(spec, `r-${rowIdx}-${colIdx}`)
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Page 02 Signature Interaction: Clickable Dog-Ear Folded Paper Corner */}
        {edition.id === 'origami-fold' && (
          <button
            type="button"
            onClick={handleCycleNext}
            className="hero-dog-ear-btn"
            aria-label="Pull folded corner to open Developer page"
            title="Pull folded corner"
          >
            <span className="hero-dog-ear-flap" aria-hidden="true" />
          </button>
        )}

        {/* Contrasting Architectural Bottom Horizon */}
        <div className={`hero-horizon horizon-${edition.id}`}>
          {edition.id === 'ink-plate' && (
            <svg
              className="hero-horizon-torn-svg"
              viewBox="0 0 1440 66"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Subtle torn white deckle under-edge */}
              <path
                d="M0,66 L0,40 L38,34 L62,42 L106,29 L144,35 L188,24 L232,33 L276,26 L318,37 L366,22 L414,29 L458,18 L512,26 L556,19 L608,28 L662,15 L716,24 L768,14 L824,25 L874,11 L928,22 L976,13 L1032,27 L1086,21 L1144,32 L1196,26 L1254,35 L1312,28 L1374,37 L1440,30 L1440,66 Z"
                fill="#FFFFFF"
                opacity="0.72"
              />
              {/* Vivid orange jagged torn-paper foreground */}
              <path
                d="M0,66 L0,48 L34,42 L68,49 L112,38 L154,44 L198,34 L244,43 L288,35 L334,44 L382,31 L430,37 L478,26 L530,34 L578,27 L630,36 L684,23 L738,31 L790,21 L844,32 L898,16 L952,29 L1002,22 L1056,35 L1110,30 L1164,41 L1218,36 L1274,45 L1332,38 L1388,46 L1440,39 L1440,66 Z"
                fill="var(--hp-horizon-bg)"
              />
            </svg>
          )}

          {edition.id === 'origami-fold' && (
            <svg
              className="hero-horizon-edge-svg"
              viewBox="0 0 1440 44"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,44 L0,26 L420,6 L940,30 L1440,10 L1440,44 Z"
                fill="currentColor"
                opacity="0.22"
              />
              <path
                d="M0,44 L0,30 L460,12 L960,34 L1440,16 L1440,44 Z"
                fill="var(--hp-horizon-bg)"
              />
            </svg>
          )}

          {edition.id === 'gravity-typeset' && (
            <svg
              className="hero-horizon-edge-svg"
              viewBox="0 0 1440 44"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,44 L0,24 C320,4 580,38 920,18 C1140,6 1310,16 1440,26 L1440,44 Z"
                fill="var(--hp-horizon-bg)"
              />
            </svg>
          )}

          {edition.id === 'shutter-snap' && (
            <div className="hero-sprocket-strip" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="hero-sprocket-hole" />
              ))}
            </div>
          )}

          <div className="hero-horizon-inner">
            <div className="hero-horizon-items" role="list" aria-label="Featured skills and builds">
              <span className="hero-horizon-dot" aria-hidden="true" />
              {edition.horizonItems.map((item, idx) => (
                <React.Fragment key={item.label}>
                  {idx > 0 && (
                    <span className="hero-horizon-sep" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <button
                    type="button"
                    role="listitem"
                    onClick={() => handleHorizonAction(item)}
                    onMouseEnter={item.projectId ? onPreloadProjects : undefined}
                    className="hero-horizon-link"
                  >
                    {item.label}
                  </button>
                </React.Fragment>
              ))}
            </div>

            <div className="hero-horizon-actions">
              <button
                type="button"
                onClick={() => onOpenProjects()}
                onMouseEnter={onPreloadProjects}
                onFocus={onPreloadProjects}
                className="hero-horizon-pill"
              >
                <span>Explore Work</span>
                <ArrowUpRight size={13} strokeWidth={2.3} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateSection('connect')}
                className="hero-horizon-pill"
              >
                <span>Connect</span>
              </button>

              <button
                type="button"
                onClick={handleCycleNext}
                className="hero-horizon-scroll"
                aria-label={
                  editionIndex < HERO_EDITIONS.length - 1
                    ? `Scroll to next page (${getHeroEdition(editionIndex + 1).wordLabel})`
                    : 'Continue to About section'
                }
              >
                <span>
                  {editionIndex < HERO_EDITIONS.length - 1
                    ? `Scroll ${edition.code}/04`
                    : 'About'}
                </span>
                <ArrowDown size={13} strokeWidth={2.3} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
