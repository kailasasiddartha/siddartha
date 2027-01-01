import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PERSONAL_INFO } from '../../config/portfolioData';
import { SectionId } from '../../types';
import type { HeroPolarity } from '../hero/heroEditionsModel';
import {
  SWISS_HERO_CHAPTERS,
  computeKineticCharTransform,
  mapScrollToChapterSpace,
  scrollProgressForSwissChapter,
} from '../hero/swissHeroModel';
import { playTactileSound } from '../../utils/tactileSound';

interface HeroSectionProps {
  onOpenProjects: (projectId?: string) => void;
  onPreloadProjects?: () => void;
  onScrollToAbout: () => void;
  onNavigateSection: (section: SectionId) => void;
  onPolarityChange?: (polarity: HeroPolarity) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onScrollToAbout,
  onPolarityChange,
}) => {
  const trackRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLSpanElement>(null);
  const subnoteRef = useRef<HTMLParagraphElement>(null);
  const line1CharRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const line2CharRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [chapterIndex, setChapterIndex] = useState<number>(0);

  const activeChapterRef = useRef<number>(0);
  // Start immediately crisp at 0 so First/Largest Contentful Paint is instant with zero initial fade lag
  const progressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const scrollMeasureRafRef = useRef<number | null>(null);

  const chapter = SWISS_HERO_CHAPTERS[chapterIndex] ?? SWISS_HERO_CHAPTERS[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    onPolarityChange?.(chapter.polarity);
  }, [chapter.polarity, onPolarityChange]);

  const applyFrameVisuals = useCallback((prog: number) => {
    const nearest = Math.max(0, Math.min(SWISS_HERO_CHAPTERS.length - 1, Math.round(prog)));
    const current = SWISS_HERO_CHAPTERS[nearest];
    const delta = prog - nearest;
    const t = Math.max(-1, Math.min(1, delta * 2));
    const absT = Math.abs(t);
    const eased = Math.sign(t) * (absT * absT * (3 - 2 * absT));
    const fade = Math.max(0, 1 - absT * 1.15);

    if (captionRef.current) {
      captionRef.current.style.opacity = String((fade * 0.5).toFixed(3));
      captionRef.current.style.transform = `translate3d(0, ${(eased * 14).toFixed(1)}px, 0)`;
    }

    if (subnoteRef.current) {
      subnoteRef.current.style.opacity = String((fade * 0.82).toFixed(3));
      subnoteRef.current.style.transform = `translate3d(0, ${(eased * 18).toFixed(1)}px, 0)`;
    }

    const len1 = current.line1.length;
    for (let i = 0; i < len1; i++) {
      const el = line1CharRefs.current[i];
      if (!el) continue;
      const xf = computeKineticCharTransform(i, len1, 0, t);
      el.style.transform = `translate3d(${xf.tx.toFixed(1)}px, ${xf.ty.toFixed(1)}px, ${xf.tz.toFixed(1)}px) rotateY(${xf.rotY.toFixed(1)}deg) rotateZ(${xf.rotZ.toFixed(1)}deg) scale(${xf.scale.toFixed(3)})`;
      el.style.opacity = String(xf.opacity.toFixed(3));
    }

    const len2 = current.line2.length;
    for (let i = 0; i < len2; i++) {
      const el = line2CharRefs.current[i];
      if (!el) continue;
      const xf = computeKineticCharTransform(i, len2, 4, t);
      el.style.transform = `translate3d(${xf.tx.toFixed(1)}px, ${xf.ty.toFixed(1)}px, ${xf.tz.toFixed(1)}px) rotateY(${xf.rotY.toFixed(1)}deg) rotateZ(${xf.rotZ.toFixed(1)}deg) scale(${xf.scale.toFixed(3)})`;
      el.style.opacity = String(xf.opacity.toFixed(3));
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const nextProg =
      progressRef.current + (targetProgressRef.current - progressRef.current) * 0.14;
    progressRef.current = nextProg;

    const nearest = Math.max(
      0,
      Math.min(SWISS_HERO_CHAPTERS.length - 1, Math.round(nextProg))
    );
    if (nearest !== activeChapterRef.current) {
      activeChapterRef.current = nearest;
      line1CharRefs.current = [];
      line2CharRefs.current = [];
      setChapterIndex(nearest);
    }

    applyFrameVisuals(nextProg);

    if (Math.abs(targetProgressRef.current - nextProg) < 0.0008) {
      progressRef.current = targetProgressRef.current;
      applyFrameVisuals(progressRef.current);
      stopLoop();
      return;
    }

    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyFrameVisuals, stopLoop]);

  const wakeLoop = useCallback(() => {
    if (reducedMotion) return;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(tick);
    }
  }, [reducedMotion, tick]);

  useLayoutEffect(() => {
    if (reducedMotion) {
      progressRef.current = chapterIndex;
      targetProgressRef.current = chapterIndex;
      applyFrameVisuals(chapterIndex);
      return;
    }
    applyFrameVisuals(progressRef.current);
  }, [applyFrameVisuals, chapterIndex, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const measureScroll = () => {
      scrollMeasureRafRef.current = null;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const rawScroll = Math.max(0, Math.min(1, -rect.top / scrollable));
      targetProgressRef.current = mapScrollToChapterSpace(rawScroll);
      wakeLoop();
    };

    const scheduleScrollSync = () => {
      if (scrollMeasureRafRef.current === null) {
        scrollMeasureRafRef.current = window.requestAnimationFrame(measureScroll);
      }
    };

    measureScroll();

    window.addEventListener('scroll', scheduleScrollSync, { passive: true });
    window.addEventListener('resize', scheduleScrollSync, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleScrollSync);
      window.removeEventListener('resize', scheduleScrollSync);
      if (scrollMeasureRafRef.current !== null) {
        window.cancelAnimationFrame(scrollMeasureRafRef.current);
        scrollMeasureRafRef.current = null;
      }
      stopLoop();
    };
  }, [reducedMotion, stopLoop, wakeLoop]);

  const scrollToChapter = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(SWISS_HERO_CHAPTERS.length - 1, targetIdx));
      playTactileSound('detent');

      if (reducedMotion) {
        activeChapterRef.current = clamped;
        setChapterIndex(clamped);
        return;
      }

      const track = trackRef.current;
      if (!track) {
        targetProgressRef.current = clamped;
        wakeLoop();
        return;
      }

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
      const targetTop = trackTop + scrollable * scrollProgressForSwissChapter(clamped);
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    },
    [reducedMotion, wakeLoop]
  );

  const handleAdvance = useCallback(() => {
    if (chapterIndex >= SWISS_HERO_CHAPTERS.length - 1) {
      playTactileSound('detent');
      onScrollToAbout();
      return;
    }
    scrollToChapter(chapterIndex + 1);
  }, [chapterIndex, onScrollToAbout, scrollToChapter]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleAdvance();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      if (chapterIndex > 0) {
        e.preventDefault();
        scrollToChapter(chapterIndex - 1);
      }
    }
  };

  return (
    <section
      id="home"
      ref={trackRef}
      className="swiss-hero-track"
      aria-label="Siddartha Kailasa 4-chapter Asymmetric Swiss Poster opening"
    >
      <div
        className={`swiss-hero-stage polarity-${chapter.polarity} ${
          chapter.index > 0 ? 'is-short-word' : ''
        }`}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        <div className="swiss-poster-inner">
          <div className="swiss-poster-main">
            <h1 className="visually-hidden">
              {PERSONAL_INFO.name} — {chapter.wordLabel}
            </h1>

            <button
              type="button"
              className="swiss-word-trigger"
              onClick={handleAdvance}
              aria-label={
                chapterIndex < SWISS_HERO_CHAPTERS.length - 1
                  ? `${chapter.wordLabel} — advance to ${SWISS_HERO_CHAPTERS[chapterIndex + 1].wordLabel}`
                  : `${chapter.wordLabel} — continue to About section`
              }
            >
              <span className="swiss-line swiss-line-primary" aria-hidden="true">
                {chapter.line1.split('').map((ch, idx) => (
                  <span
                    key={`${chapter.code}-1-${idx}`}
                    ref={(el) => {
                      line1CharRefs.current[idx] = el;
                    }}
                    className="swiss-char"
                  >
                    {ch}
                  </span>
                ))}
              </span>

              <span className="swiss-line swiss-line-accent" aria-hidden="true">
                {chapter.line2.split('').map((ch, idx) => (
                  <span
                    key={`${chapter.code}-2-${idx}`}
                    ref={(el) => {
                      line2CharRefs.current[idx] = el;
                    }}
                    className="swiss-char"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </button>
          </div>

          <div className="swiss-poster-footer">
            {chapter.polarity !== 'orange' ? (
              <span ref={captionRef} className="swiss-poster-caption">
                {chapter.caption}
              </span>
            ) : (
              <span aria-hidden="true" />
            )}
            <p ref={subnoteRef} className="swiss-poster-statement">
              {chapter.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
