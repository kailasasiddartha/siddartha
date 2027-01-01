import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';
import { playTactileSound } from '../../utils/tactileSound';
import {
  LANYARD_REST_STATE,
  applyElasticDragOffset,
  computeLanyardCurve,
  isLanyardSettled,
  stepLanyardPhysics,
  type LanyardPhysicsState,
  type LanyardTarget,
} from './hangingIdCardModel';

export interface HangingIdCardProps {
  /** Portrait photo URL for the ID card window */
  photoUrl?: string;
}

const BADGE_REST_Y = 184;

export const HangingIdCard: React.FC<HangingIdCardProps> = ({ photoUrl }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const badgeRigRef = useRef<HTMLDivElement>(null);
  const badgeTiltRef = useRef<HTMLDivElement>(null);
  const anchorGroupRef = useRef<SVGGElement>(null);
  const strapShadowPathRef = useRef<SVGPathElement>(null);
  const strapPathRef = useRef<SVGPathElement>(null);
  const strapInnerPathRef = useRef<SVGPathElement>(null);
  const strapHighlightPathRef = useRef<SVGPathElement>(null);
  const strapTextPathRef = useRef<SVGPathElement>(null);
  const strapFirstNameRef = useRef<SVGTextPathElement>(null);
  const strapLastNameRef = useRef<SVGTextPathElement>(null);

  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const physicsRef = useRef<LanyardPhysicsState>({ ...LANYARD_REST_STATE });
  const targetRef = useRef<LanyardTarget>({ x: 0, y: 0, tiltX: 0, tiltY: 0 });
  const draggingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const stageWidthRef = useRef<number>(340);
  const reducedMotionRef = useRef<boolean>(false);

  const dragPointerRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const applyVisuals = useCallback((state: LanyardPhysicsState) => {
    const stageW = stageWidthRef.current || 340;
    const anchorX = stageW / 2;
    const curve = computeLanyardCurve(
      anchorX,
      BADGE_REST_Y,
      state.x,
      state.y,
      state.angle
    );

    if (anchorGroupRef.current) {
      anchorGroupRef.current.setAttribute(
        'transform',
        `translate(${anchorX.toFixed(1)}, 0)`
      );
    }
    if (strapShadowPathRef.current) {
      strapShadowPathRef.current.setAttribute('d', curve.path);
    }
    if (strapPathRef.current) {
      strapPathRef.current.setAttribute('d', curve.path);
    }
    if (strapInnerPathRef.current) {
      strapInnerPathRef.current.setAttribute('d', curve.path);
    }
    if (strapHighlightPathRef.current) {
      strapHighlightPathRef.current.setAttribute('d', curve.path);
    }
    if (strapTextPathRef.current) {
      strapTextPathRef.current.setAttribute('d', curve.path);
    }

    // Subtly show "SIDDARTHA" on the resting strap; smoothly reveal full "SIDDARTHA KAILASA" when pulled
    const strapLen = Math.hypot(
      curve.endX - curve.anchorX,
      curve.endY - curve.anchorY
    );
    const pullT = Math.max(0, Math.min(1, (strapLen - 174) / 48));
    const compressFade = Math.max(0, Math.min(1, (strapLen - 96) / 36));
    const firstOpacity = (0.34 + pullT * 0.48) * compressFade;
    const lastOpacity = pullT * 0.82 * compressFade;
    const firstOffset = 47 - pullT * 12;
    const lastOffset = 58 + pullT * 7;

    if (strapFirstNameRef.current) {
      strapFirstNameRef.current.setAttribute('startOffset', `${firstOffset.toFixed(1)}%`);
      strapFirstNameRef.current.style.opacity = firstOpacity.toFixed(3);
    }
    if (strapLastNameRef.current) {
      strapLastNameRef.current.setAttribute('startOffset', `${lastOffset.toFixed(1)}%`);
      strapLastNameRef.current.style.opacity = lastOpacity.toFixed(3);
    }

    if (badgeRigRef.current) {
      badgeRigRef.current.style.transform = `translate3d(${state.x.toFixed(2)}px, ${(BADGE_REST_Y + state.y).toFixed(2)}px, 0) rotate(${state.angle.toFixed(2)}deg)`;
    }

    if (badgeTiltRef.current) {
      badgeTiltRef.current.style.transform = `rotateX(${state.tiltX.toFixed(2)}deg) rotateY(${state.tiltY.toFixed(2)}deg)`;

      const glareX = 50 + state.tiltY * 2.1;
      const glareY = 30 - state.tiltX * 2.1;
      const lift = Math.min(1, Math.hypot(state.x, state.y) / 140);
      const shadowX = (-state.x * 0.08 - state.tiltY * 0.85).toFixed(1);
      const shadowY = (20 + lift * 18).toFixed(1);
      const shadowBlur = (34 + lift * 20).toFixed(1);

      badgeTiltRef.current.style.setProperty('--id-glare-x', `${glareX.toFixed(1)}%`);
      badgeTiltRef.current.style.setProperty('--id-glare-y', `${glareY.toFixed(1)}%`);
      badgeTiltRef.current.style.setProperty('--id-shadow-x', `${shadowX}px`);
      badgeTiltRef.current.style.setProperty('--id-shadow-y', `${shadowY}px`);
      badgeTiltRef.current.style.setProperty('--id-shadow-blur', `${shadowBlur}px`);
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = null;
  }, []);

  const tick = useCallback(
    (now: number) => {
      const prev = lastFrameRef.current ?? now;
      lastFrameRef.current = now;
      const dt = (now - prev) / 1000;

      const nextState = stepLanyardPhysics(
        physicsRef.current,
        dt,
        draggingRef.current,
        targetRef.current
      );
      physicsRef.current = nextState;
      applyVisuals(nextState);

      if (!draggingRef.current && isLanyardSettled(nextState, targetRef.current)) {
        physicsRef.current = {
          ...LANYARD_REST_STATE,
          x: targetRef.current.x,
          y: targetRef.current.y,
          tiltX: targetRef.current.tiltX,
          tiltY: targetRef.current.tiltY,
        };
        applyVisuals(physicsRef.current);
        stopLoop();
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [applyVisuals, stopLoop]
  );

  const ensureLoopRunning = useCallback(() => {
    if (reducedMotionRef.current) {
      physicsRef.current = {
        ...LANYARD_REST_STATE,
        x: targetRef.current.x,
        y: targetRef.current.y,
      };
      applyVisuals(physicsRef.current);
      return;
    }
    if (rafRef.current === null) {
      lastFrameRef.current = null;
      rafRef.current = window.requestAnimationFrame(tick);
    }
  }, [applyVisuals, tick]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stageWidthRef.current = stage.clientWidth || 340;
    applyVisuals(physicsRef.current);
  }, [applyVisuals]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const handleMotionChange = () => {
      reducedMotionRef.current = mq.matches;
    };
    mq.addEventListener('change', handleMotionChange);

    const stage = stageRef.current;
    const syncWidth = () => {
      if (!stage) return;
      stageWidthRef.current = stage.clientWidth || 340;
      applyVisuals(physicsRef.current);
    };

    let ro: ResizeObserver | null = null;
    if (stage && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncWidth);
      ro.observe(stage);
    }

    return () => {
      mq.removeEventListener('change', handleMotionChange);
      ro?.disconnect();
      stopLoop();
    };
  }, [applyVisuals, stopLoop]);

  // Subtle lifelike entrance sway on first scroll into view
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    let hasTriggered = false;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasTriggered || reducedMotionRef.current) return;
        hasTriggered = true;
        physicsRef.current = {
          ...physicsRef.current,
          x: 28,
          vx: -125,
          angle: -7,
          vAngle: 28,
        };
        ensureLoopRunning();
      },
      { threshold: 0.3 }
    );
    io.observe(stage);
    return () => io.disconnect();
  }, [ensureLoopRunning]);

  const toggleFlip = useCallback(() => {
    playTactileSound('page');
    setIsFlipped((prev) => !prev);
    if (!reducedMotionRef.current) {
      physicsRef.current = {
        ...physicsRef.current,
        vAngle: physicsRef.current.vAngle + (isFlipped ? -26 : 26),
      };
      ensureLoopRunning();
    }
  }, [ensureLoopRunning, isFlipped]);

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('button, a')) return;

    draggingRef.current = true;
    setIsDragging(true);
    dragPointerRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: physicsRef.current.x,
      originY: physicsRef.current.y,
      moved: false,
    };
    targetRef.current = {
      ...targetRef.current,
      x: physicsRef.current.x,
      y: physicsRef.current.y,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    ensureLoopRunning();
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragPointerRef.current;
    if (drag && e.pointerId === drag.pointerId) {
      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;
      if (Math.hypot(dx, dy) > 6) {
        drag.moved = true;
      }
      const elastic = applyElasticDragOffset(drag.originX + dx, drag.originY + dy);
      targetRef.current = {
        ...targetRef.current,
        x: elastic.x,
        y: elastic.y,
      };
      ensureLoopRunning();
      return;
    }

    if (reducedMotionRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRef.current = {
      ...targetRef.current,
      tiltX: -ny * 8,
      tiltY: nx * 10,
    };
    ensureLoopRunning();
  };

  const finishCardPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragPointerRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    const wasClick = !drag.moved;
    dragPointerRef.current = null;
    draggingRef.current = false;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    targetRef.current = { x: 0, y: 0, tiltX: 0, tiltY: 0 };
    ensureLoopRunning();

    if (wasClick) {
      toggleFlip();
    }
  };

  const handleCardPointerLeave = () => {
    if (draggingRef.current) return;
    targetRef.current = {
      ...targetRef.current,
      tiltX: 0,
      tiltY: 0,
    };
    ensureLoopRunning();
  };

  return (
    <div
      ref={stageRef}
      role="region"
      className={`id-card-hanging-zone ${isDragging ? 'is-dragging' : ''}`}
      aria-label="Interactive hanging studio ID card for Siddartha Kailasa"
    >
      {/* Dynamic Curved Woven Nylon Lanyard Ribbon */}
      <svg className="id-lanyard-svg" aria-hidden="true" focusable="false">
        <defs>
          <filter id="id-lanyard-blur" x="-40%" y="-10%" width="180%" height="130%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <path
            id="id-lanyard-text-curve"
            ref={strapTextPathRef}
            d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
            fill="none"
          />
        </defs>

        {/* Subtle recessed ceiling exit shadow flush with the top edge */}
        <g ref={anchorGroupRef} transform="translate(170, 0)">
          <rect x="-15" y="-3" width="30" height="6" rx="3" fill="rgba(20, 20, 20, 0.16)" />
        </g>

        {/* Realistic soft Gaussian cast shadow behind the nylon ribbon (no hard grey stripe) */}
        <path
          ref={strapShadowPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="rgba(17, 17, 17, 0.18)"
          strokeWidth="19"
          strokeLinecap="butt"
          transform="translate(2, 4)"
          filter="url(#id-lanyard-blur)"
        />

        {/* Matte charcoal braided nylon webbing strap */}
        <path
          ref={strapPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="#19191D"
          strokeWidth="20"
          strokeLinecap="butt"
        />

        {/* Fine inner woven rib core */}
        <path
          ref={strapInnerPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="#232329"
          strokeWidth="13.5"
          strokeLinecap="butt"
        />

        {/* Subtle satin center weave sheen */}
        <path
          ref={strapHighlightPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="6"
          strokeDasharray="1 2.2"
          strokeLinecap="butt"
        />

        {/* Woven lanyard silkscreen: subtle "SIDDARTHA" at rest, smoothly revealing "SIDDARTHA KAILASA" on pull */}
        <text className="id-lanyard-strap-name" dominantBaseline="central" textAnchor="middle">
          <textPath
            ref={strapFirstNameRef}
            href="#id-lanyard-text-curve"
            startOffset="47%"
            style={{ opacity: 0.34 }}
          >
            {PERSONAL_INFO.firstName.toUpperCase()}
          </textPath>
        </text>
        <text className="id-lanyard-strap-name" dominantBaseline="central" textAnchor="middle">
          <textPath
            ref={strapLastNameRef}
            href="#id-lanyard-text-curve"
            startOffset="58%"
            style={{ opacity: 0 }}
          >
            {PERSONAL_INFO.lastName.toUpperCase()}
          </textPath>
        </text>
      </svg>

      {/* Physics-driven Badge Rig with Brushed-Steel Clasp physically passing through the punched slot */}
      <div ref={badgeRigRef} className="id-badge-rig">
        <svg className="id-badge-clasp" viewBox="0 0 52 60" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="id-clasp-crimp" x1="15" y1="6" x2="37" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D1E22" />
              <stop offset="28%" stopColor="#3B3E47" />
              <stop offset="56%" stopColor="#26282E" />
              <stop offset="100%" stopColor="#131417" />
            </linearGradient>
            <linearGradient id="id-clasp-steel" x1="16" y1="20" x2="36" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5D626C" />
              <stop offset="32%" stopColor="#F2F4F8" />
              <stop offset="68%" stopColor="#9DA4B0" />
              <stop offset="100%" stopColor="#4A4E57" />
            </linearGradient>
            <linearGradient id="id-clasp-tab" x1="20" y1="30" x2="32" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2B2D34" />
              <stop offset="48%" stopColor="#1B1C21" />
              <stop offset="100%" stopColor="#111216" />
            </linearGradient>
          </defs>

          {/* Flush anodized strap crimp collar hugging the 20px woven nylon end cleanly */}
          <rect
            x="15"
            y="6"
            width="22"
            height="12"
            rx="2.6"
            fill="url(#id-clasp-crimp)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="0.8"
          />
          <line x1="16.5" y1="9.2" x2="35.5" y2="9.2" stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" />
          <circle cx="20.5" cy="13.2" r="1.15" fill="#0D0E11" stroke="rgba(255,255,255,0.22)" strokeWidth="0.45" />
          <circle cx="31.5" cy="13.2" r="1.15" fill="#0D0E11" stroke="rgba(255,255,255,0.22)" strokeWidth="0.45" />

          {/* Brushed steel swivel D-ring / bail */}
          <rect
            x="19.5"
            y="16.5"
            width="13"
            height="11.5"
            rx="4.8"
            stroke="url(#id-clasp-steel)"
            strokeWidth="2.8"
          />

          {/* Matte-black snap-tab passing cleanly over the top card edge (y=36) and locking INSIDE the punched slot hole (y=46..53) */}
          <path
            d="M21 26.5 H31 V49.5 C31 51.4 29.4 52.5 26 52.5 C22.6 52.5 21 51.4 21 49.5 Z"
            fill="url(#id-clasp-tab)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="0.75"
          />
          {/* Subtle top highlight bevel on the clasp strap */}
          <line x1="22.8" y1="28.5" x2="22.8" y2="49.5" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" strokeLinecap="round" />

          {/* Brushed steel snap rivet securing the folded loop */}
          <circle cx="26" cy="39" r="3.1" fill="url(#id-clasp-steel)" stroke="#23252B" strokeWidth="0.7" />
          <circle cx="26" cy="39" r="1.05" fill="#2A2D34" />

          {/* Dark fold crease right where the strap tucks through the bottom edge of the punched slot */}
          <rect x="21" y="49.6" width="10" height="2.4" rx="1.2" fill="#0B0C0F" opacity="0.88" />
        </svg>

        <div
          ref={badgeTiltRef}
          className="id-badge-tilt"
          onPointerDown={handleCardPointerDown}
          onPointerMove={handleCardPointerMove}
          onPointerUp={finishCardPointer}
          onPointerCancel={finishCardPointer}
          onPointerLeave={handleCardPointerLeave}
        >
          <div className={`id-badge-flipper ${isFlipped ? 'is-flipped' : ''}`}>
            {/* ================= FRONT FACE ================= */}
            <div className="id-badge-face id-badge-front" aria-hidden={isFlipped}>
              <div className="id-badge-slot" aria-hidden="true" />
              <div className="id-badge-glare" aria-hidden="true" />

              <div className="id-badge-top-meta">
                <span>PORTFOLIO · ID CARD</span>
              </div>

              <div className="id-badge-portrait-frame">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Siddartha Kailasa"
                    width={212}
                    height={212}
                    className="id-badge-photo"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <div className="id-badge-monogram-stage" aria-hidden="true">
                    <div className="id-badge-grid-bg" />
                    <svg
                      viewBox="0 0 180 180"
                      className="id-badge-emblem-svg"
                      fill="none"
                    >
                      <circle
                        cx="90"
                        cy="90"
                        r="64"
                        stroke="rgba(20,20,20,0.09)"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="48"
                        fill="rgba(255,255,255,0.78)"
                        stroke="rgba(20,20,20,0.12)"
                        strokeWidth="1.2"
                      />
                      <text
                        x="90"
                        y="101"
                        textAnchor="middle"
                        className="id-badge-emblem-letters"
                      >
                        KS
                      </text>
                      <text
                        x="90"
                        y="118"
                        textAnchor="middle"
                        className="id-badge-emblem-sub"
                      >
                        AI · SYSTEMS
                      </text>
                    </svg>
                  </div>
                )}
              </div>

              <div className="id-badge-identity">
                <h3 className="id-badge-name">{PERSONAL_INFO.name}</h3>
                <p className="id-badge-role">Engineer · Systems &amp; AI</p>
              </div>

              <div className="id-badge-footer">
                <button
                  type="button"
                  className="id-badge-text-action"
                  onClick={toggleFlip}
                  tabIndex={isFlipped ? -1 : 0}
                >
                  FLIP PASS
                </button>
                <button
                  type="button"
                  className="id-badge-flip-btn"
                  onClick={toggleFlip}
                  tabIndex={isFlipped ? -1 : 0}
                  aria-label="Flip ID card to view back"
                >
                  <RotateCw size={13} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ================= BACK FACE (SWISS MUSEUM PASS + BARCODE) ================= */}
            <div className="id-badge-face id-badge-back" aria-hidden={!isFlipped}>
              <div className="id-badge-slot" aria-hidden="true" />
              <div className="id-badge-glare" aria-hidden="true" />

              <div className="id-badge-top-meta">
                <span>STUDIO PASS</span>
              </div>

              <div className="id-badge-swiss-rule">
                <p className="id-badge-swiss-statement">
                  BUILD
                  <br />
                  THINGS
                  <br />
                  <span className="id-badge-swiss-muted">THAT LAST.</span>
                </p>
              </div>

              <p className="id-badge-swiss-copy">
                Focused on clear architecture, tactile interfaces, and software
                that feels intentional down to the last pixel.
              </p>

              <div className="id-badge-barcode-footer">
                <div className="id-badge-barcode-block">
                  <svg
                    viewBox="0 0 168 28"
                    className="id-badge-barcode-svg"
                    role="img"
                    aria-label="Studio pass barcode"
                  >
                    <g fill="#141414">
                      <rect x="0" y="0" width="3" height="28" />
                      <rect x="5" y="0" width="1.5" height="28" />
                      <rect x="9" y="0" width="4" height="28" />
                      <rect x="16" y="0" width="2" height="28" />
                      <rect x="20.5" y="0" width="1.5" height="28" />
                      <rect x="24.5" y="0" width="3.5" height="28" />
                      <rect x="31" y="0" width="1.5" height="28" />
                      <rect x="35" y="0" width="2.5" height="28" />
                      <rect x="40" y="0" width="4.5" height="28" />
                      <rect x="47.5" y="0" width="1.5" height="28" />
                      <rect x="51.5" y="0" width="3" height="28" />
                      <rect x="57.5" y="0" width="2" height="28" />
                      <rect x="62.5" y="0" width="4.5" height="28" />
                      <rect x="70" y="0" width="1.5" height="28" />
                      <rect x="74" y="0" width="2.5" height="28" />
                      <rect x="79.5" y="0" width="1.5" height="28" />
                      <rect x="83.5" y="0" width="3.5" height="28" />
                      <rect x="90" y="0" width="2" height="28" />
                      <rect x="95" y="0" width="1.5" height="28" />
                      <rect x="99" y="0" width="4" height="28" />
                      <rect x="106" y="0" width="2" height="28" />
                      <rect x="111" y="0" width="3" height="28" />
                      <rect x="117" y="0" width="1.5" height="28" />
                      <rect x="121.5" y="0" width="3.5" height="28" />
                      <rect x="128" y="0" width="2" height="28" />
                      <rect x="133" y="0" width="4" height="28" />
                      <rect x="140" y="0" width="1.5" height="28" />
                      <rect x="144" y="0" width="3" height="28" />
                      <rect x="150" y="0" width="2" height="28" />
                      <rect x="155" y="0" width="4.5" height="28" />
                      <rect x="162.5" y="0" width="1.5" height="28" />
                      <rect x="166" y="0" width="2" height="28" />
                    </g>
                  </svg>
                  <span className="id-badge-barcode-caption">
                    {PERSONAL_INFO.name.toUpperCase()}
                  </span>
                </div>

                <button
                  type="button"
                  className="id-badge-flip-btn"
                  onClick={toggleFlip}
                  tabIndex={isFlipped ? 0 : -1}
                  aria-label="Flip ID card back to front"
                >
                  <RotateCw size={13} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HangingIdCard;
