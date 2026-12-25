import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Stamp } from 'lucide-react';
import { playTactileSound } from '../../utils/tactileSound';
import {
  BUILD_LOOP_STEPS,
  CURRENT_OBSESSIONS,
  INITIAL_PIN_LAYOUT,
  STUDIO_PASS_FIELDS,
  clampPinPosition,
  resolveDefaultPinPosition,
  type PinArtifactId,
  type PinPosition,
} from '../about/aboutPinboardModel';

interface AboutSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

const ARTIFACT_IDS: PinArtifactId[] = [
  'manifesto',
  'build-loop',
  'obsessions',
  'studio-pass',
];

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenProjects }) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<PinArtifactId, HTMLElement | null>>({
    manifesto: null,
    'build-loop': null,
    obsessions: null,
    'studio-pass': null,
  });

  const [isFreeform, setIsFreeform] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [positions, setPositions] = useState<Record<PinArtifactId, PinPosition> | null>(null);
  const [zOrders, setZOrders] = useState<Record<PinArtifactId, number>>({
    manifesto: INITIAL_PIN_LAYOUT.manifesto.initialZ,
    'build-loop': INITIAL_PIN_LAYOUT['build-loop'].initialZ,
    obsessions: INITIAL_PIN_LAYOUT.obsessions.initialZ,
    'studio-pass': INITIAL_PIN_LAYOUT['studio-pass'].initialZ,
  });
  const topZRef = useRef<number>(8);
  const [draggingId, setDraggingId] = useState<PinArtifactId | null>(null);
  const [hasMovedAny, setHasMovedAny] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const [activeLoopStep, setActiveLoopStep] = useState<number>(0);
  const [isStamped, setIsStamped] = useState<boolean>(false);

  const dragMetaRef = useRef<{
    id: PinArtifactId;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    latestX: number;
    latestY: number;
    cardW: number;
    cardH: number;
    boardW: number;
    boardH: number;
  } | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const hasMovedRef = useRef<boolean>(false);

  const computeInitialPositions = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const boardW = board.clientWidth;
    const boardH = board.clientHeight;
    if (boardW < 600 || boardH < 300) return;

    const next = {} as Record<PinArtifactId, PinPosition>;
    for (const id of ARTIFACT_IDS) {
      const el = cardRefs.current[id];
      const w = el?.offsetWidth || 320;
      const h = el?.offsetHeight || 220;
      next[id] = resolveDefaultPinPosition(INITIAL_PIN_LAYOUT[id], w, h, boardW, boardH);
    }
    setPositions(next);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 960px)');
    const syncMode = () => setIsFreeform(mq.matches);
    syncMode();
    mq.addEventListener('change', syncMode);
    return () => mq.removeEventListener('change', syncMode);
  }, []);

  useLayoutEffect(() => {
    if (!isFreeform) return;
    computeInitialPositions();
  }, [computeInitialPositions, isFreeform]);

  useEffect(() => {
    if (!isFreeform) return;
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!hasMovedAny) {
        computeInitialPositions();
      } else {
        const boardW = board.clientWidth;
        const boardH = board.clientHeight;
        setPositions((prev) => {
          if (!prev) return prev;
          const clamped = { ...prev };
          for (const id of ARTIFACT_IDS) {
            const el = cardRefs.current[id];
            clamped[id] = clampPinPosition(
              prev[id].x,
              prev[id].y,
              el?.offsetWidth || 320,
              el?.offsetHeight || 220,
              boardW,
              boardH
            );
          }
          return clamped;
        });
      }
    });
    ro.observe(board);
    return () => ro.disconnect();
  }, [computeInitialPositions, hasMovedAny, isFreeform]);

  const bringToFront = useCallback((id: PinArtifactId) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setZOrders((prev) => ({ ...prev, [id]: nextZ }));
  }, []);

  const handleCardPointerDown = (
    id: PinArtifactId,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (!isFreeform) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;

    const board = boardRef.current;
    const card = cardRefs.current[id];
    if (!board || !card) return;

    bringToFront(id);
    setIsResetting(false);
    setDraggingId(id);

    const currentPos = positions?.[id] ?? { x: card.offsetLeft, y: card.offsetTop };
    dragMetaRef.current = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: currentPos.x,
      originY: currentPos.y,
      latestX: currentPos.x,
      latestY: currentPos.y,
      cardW: card.offsetWidth,
      cardH: card.offsetHeight,
      boardW: board.clientWidth,
      boardH: board.clientHeight,
    };

    try {
      card.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || e.pointerId !== meta.pointerId) return;

    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    if (Math.hypot(dx, dy) > 4 && !hasMovedRef.current) {
      hasMovedRef.current = true;
      setHasMovedAny(true);
    }

    const nextPos = clampPinPosition(
      meta.originX + dx,
      meta.originY + dy,
      meta.cardW,
      meta.cardH,
      meta.boardW,
      meta.boardH
    );

    meta.latestX = nextPos.x;
    meta.latestY = nextPos.y;

    if (dragRafRef.current === null) {
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        const active = dragMetaRef.current;
        if (!active) return;
        const card = cardRefs.current[active.id];
        if (!card) return;
        const tx = active.latestX - active.originX;
        const ty = active.latestY - active.originY;
        card.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(0deg) scale(1.03)`;
      });
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || e.pointerId !== meta.pointerId) return;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    const card = cardRefs.current[meta.id];
    try {
      if (card?.hasPointerCapture(e.pointerId)) {
        card.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    const committedPos = { x: meta.latestX, y: meta.latestY };
    const draggedCardId = meta.id;
    dragMetaRef.current = null;
    setPositions((prev) => (prev ? { ...prev, [draggedCardId]: committedPos } : prev));
    setDraggingId(null);
  };

  useEffect(() => {
    return () => {
      if (dragRafRef.current !== null) {
        window.cancelAnimationFrame(dragRafRef.current);
      }
    };
  }, []);

  const handleResetBoard = () => {
    setIsResetting(true);
    hasMovedRef.current = false;
    setHasMovedAny(false);
    setZOrders({
      manifesto: INITIAL_PIN_LAYOUT.manifesto.initialZ,
      'build-loop': INITIAL_PIN_LAYOUT['build-loop'].initialZ,
      obsessions: INITIAL_PIN_LAYOUT.obsessions.initialZ,
      'studio-pass': INITIAL_PIN_LAYOUT['studio-pass'].initialZ,
    });
    computeInitialPositions();
    window.setTimeout(() => setIsResetting(false), 450);
  };

  const getCardStyle = (id: PinArtifactId): React.CSSProperties | undefined => {
    if (!isFreeform) return undefined;
    const preset = INITIAL_PIN_LAYOUT[id];
    const pos = positions?.[id];
    const isDragging = draggingId === id;
    return {
      left: pos ? `${pos.x}px` : `${preset.xPct}%`,
      top: pos ? `${pos.y}px` : `${preset.yPx}px`,
      zIndex: zOrders[id],
      transform: isDragging
        ? 'rotate(0deg) scale(1.03)'
        : `rotate(${preset.rotateDeg}deg)`,
    };
  };

  const currentStep = BUILD_LOOP_STEPS[activeLoopStep] ?? BUILD_LOOP_STEPS[0];

  return (
    <section
      id="about"
      className="portfolio-section about-studio-section"
      aria-labelledby="about-studio-heading"
    >
      <div className="section-container">
        <div className="about-pinboard-frame">
          <div className="about-paper-grain" aria-hidden="true" />

          {/* 4 Hairline Registration Crosshairs matching Hero Page 01 */}
          <span className="about-reg-cross arc-tl" aria-hidden="true" />
          <span className="about-reg-cross arc-tr" aria-hidden="true" />
          <span className="about-reg-cross arc-bl" aria-hidden="true" />
          <span className="about-reg-cross arc-br" aria-hidden="true" />

          {/* Studio Header Bar */}
          <div className="about-studio-header">
            <div className="about-studio-title-group">
              <h2 id="about-studio-heading" className="about-studio-heading">
                Inside the Studio
              </h2>
              <p className="about-studio-sub">
                How I think, constrain, and build—grab and rearrange any piece on the board.
              </p>
            </div>

            <div className="about-studio-controls">
              <span className="about-studio-coord">HYD // 17.48° N · 78.36° E</span>
              {isFreeform && (
                <button
                  type="button"
                  onClick={handleResetBoard}
                  className="about-reset-btn"
                  aria-label="Reset studio pinboard layout"
                >
                  <RotateCcw size={13} strokeWidth={2.3} aria-hidden="true" />
                  <span>Reset Board</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Pinboard Surface */}
          <div
            ref={boardRef}
            className={`about-pinboard-surface ${isFreeform ? 'is-freeform' : 'is-stacked'} ${
              isResetting ? 'is-resetting' : ''
            }`}
          >
            {/* Artifact 01: Handwritten Manifesto Lined Paper */}
            <article
              ref={(el) => {
                cardRefs.current.manifesto = el;
              }}
              className={`studio-pin-card pin-manifesto ${
                draggingId === 'manifesto' ? 'is-dragging' : ''
              }`}
              style={getCardStyle('manifesto')}
              onPointerDown={(e) => handleCardPointerDown('manifesto', e)}
              onPointerMove={handleCardPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <span className="pin-drafting-tape" aria-hidden="true" />
              <div className="pin-card-head">
                <span className="pin-code">NOTE 01 // MANIFESTO</span>
                <span className="pin-drag-dots" aria-hidden="true" />
              </div>
              <blockquote className="pin-manifesto-quote">
                “I don’t build demos to look clever—I build real systems to test whether an idea actually holds up under pressure.”
              </blockquote>
              <div className="pin-manifesto-sign">
                <span>— Siddartha Kailasa</span>
                <span>Empirical First</span>
              </div>
            </article>

            {/* Artifact 02: Vivid Orange Interactive 0 -> 1 Build Loop Plate */}
            <article
              ref={(el) => {
                cardRefs.current['build-loop'] = el;
              }}
              className={`studio-pin-card pin-build-loop ${
                draggingId === 'build-loop' ? 'is-dragging' : ''
              }`}
              style={getCardStyle('build-loop')}
              onPointerDown={(e) => handleCardPointerDown('build-loop', e)}
              onPointerMove={handleCardPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <span className="pin-tack pin-tack-ivory" aria-hidden="true" />
              <div className="pin-card-head pin-head-light">
                <span className="pin-code">HOW I WORK // 0 → 1 LOOP</span>
              </div>

              <div className="pin-loop-grid" role="tablist" aria-label="Engineering build loop">
                {BUILD_LOOP_STEPS.map((step, idx) => {
                  const isActive = idx === activeLoopStep;
                  return (
                    <button
                      key={step.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveLoopStep(idx)}
                      className={`pin-loop-key ${isActive ? 'is-active' : ''}`}
                    >
                      <span className="pin-loop-key-code">{step.code}</span>
                      <span className="pin-loop-key-label">{step.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="pin-loop-rule" aria-live="polite">
                {currentStep.rule}
              </p>
            </article>

            {/* Artifact 03: Sunlit Biscuit-Peach Archival Punch-Card (Current Obsessions) */}
            <article
              ref={(el) => {
                cardRefs.current.obsessions = el;
              }}
              className={`studio-pin-card pin-obsessions ${
                draggingId === 'obsessions' ? 'is-dragging' : ''
              }`}
              style={getCardStyle('obsessions')}
              onPointerDown={(e) => handleCardPointerDown('obsessions', e)}
              onPointerMove={handleCardPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <span className="pin-tack pin-tack-orange" aria-hidden="true" />
              <div className="pin-punch-holes" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="pin-obsessions-body">
                <div className="pin-card-head">
                  <span className="pin-code">INDEX 03 // OBSESSIONS</span>
                </div>
                <ul className="pin-obsessions-list">
                  {CURRENT_OBSESSIONS.map((item, idx) => (
                    <li key={item}>
                      <span className="pin-obs-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Artifact 04: Perforated Hyderabad Studio Pass + Interactive Ink Stamp */}
            <article
              ref={(el) => {
                cardRefs.current['studio-pass'] = el;
              }}
              className={`studio-pin-card pin-studio-pass ${
                draggingId === 'studio-pass' ? 'is-dragging' : ''
              }`}
              style={getCardStyle('studio-pass')}
              onPointerDown={(e) => handleCardPointerDown('studio-pass', e)}
              onPointerMove={handleCardPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <span className="pin-drafting-tape pin-tape-tilted" aria-hidden="true" />
              <div className="pin-pass-top">
                <div>
                  <span className="pin-code">STUDIO PASS // HYD</span>
                  <div className="pin-pass-sub">B.Tech AI &amp; ML · Builder &amp; Organizer</div>
                </div>
                <svg
                  viewBox="0 0 40 40"
                  className="pin-pass-compass"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="20" cy="20" r="16" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 3" opacity="0.55" />
                  <path d="M20 5 L23 17 L35 20 L23 23 L20 35 L17 23 L5 20 L17 17 Z" stroke="#FF4D1A" strokeWidth="1.5" strokeLinejoin="round" />
                  <circle cx="20" cy="20" r="2.2" fill="currentColor" />
                </svg>
              </div>

              <div className="pin-pass-specs">
                {STUDIO_PASS_FIELDS.map((field) => (
                  <div key={field.label} className="pin-pass-cell">
                    <span className="pin-pass-label">{field.label}</span>
                    <span className={`pin-pass-val ${field.accent ? 'is-accent' : ''}`}>
                      {field.value}
                    </span>
                  </div>
                ))}
              </div>

              {isStamped && (
                <div className="pin-approval-seal" aria-live="polite">
                  OPEN TO BUILD · 2026
                </div>
              )}

              <div className="pin-pass-footer">
                <button
                  type="button"
                  onClick={() => {
                  playTactileSound('stamp');
                  setIsStamped((prev) => !prev);
                }}
                  className="pin-pass-stamp-btn"
                >
                  <Stamp size={13} strokeWidth={2.2} aria-hidden="true" />
                  <span>{isStamped ? 'Stamped' : 'Stamp Pass'}</span>
                </button>

                {onOpenProjects && (
                  <button
                    type="button"
                    onClick={() => onOpenProjects()}
                    className="pin-pass-link"
                  >
                    <span>See Builds</span>
                    <ArrowUpRight size={13} strokeWidth={2.3} aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
