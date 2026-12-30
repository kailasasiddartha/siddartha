import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, RotateCw } from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';
import { playTactileSound } from '../../utils/tactileSound';
import {
  LANYARD_REST_STATE,
  applyElasticDragOffset,
  computeLanyardCurve,
  generateBadgeQrMatrix,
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
  const strapTextPathRef = useRef<SVGPathElement>(null);

  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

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

  const qrMatrix = useMemo(
    () => generateBadgeQrMatrix(PERSONAL_INFO.contact.github),
    []
  );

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
    if (strapTextPathRef.current) {
      strapTextPathRef.current.setAttribute('d', curve.path);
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
    syncWidth();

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

  const handleCopy = useCallback(async (label: string, value: string) => {
    playTactileSound('detent');
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
    setCopiedField(label);
    window.setTimeout(() => {
      setCopiedField((curr) => (curr === label ? null : curr));
    }, 1800);
  }, []);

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
      className={`id-card-hanging-zone ${isDragging ? 'is-dragging' : ''}`}
      aria-label="Interactive hanging studio ID card for Siddartha Kailasa"
    >
      {/* Dynamic Curved Woven Lanyard Ribbon */}
      <svg className="id-lanyard-svg" aria-hidden="true" focusable="false">
        <defs>
          <path
            id="id-lanyard-text-curve"
            ref={strapTextPathRef}
            d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
            fill="none"
          />
        </defs>

        {/* Top exit slot shadow flush with the top edge */}
        <g ref={anchorGroupRef} transform="translate(170, 0)">
          <rect x="-18" y="-3" width="36" height="7" rx="3.5" fill="rgba(20, 20, 20, 0.2)" />
        </g>

        {/* Soft cast shadow behind woven lanyard */}
        <path
          ref={strapShadowPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="rgba(17, 17, 17, 0.13)"
          strokeWidth="26"
          strokeLinecap="butt"
          transform="translate(4, 5)"
        />

        {/* Matte charcoal woven nylon strap */}
        <path
          ref={strapPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="#18181B"
          strokeWidth="23"
          strokeLinecap="butt"
        />

        {/* Subtle woven texture stitching */}
        <path
          ref={strapInnerPathRef}
          d={`M 170 -6 Q 170 84 170 ${BADGE_REST_Y - 24}`}
          fill="none"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="17"
          strokeDasharray="1.5 3"
        />

        {/* Subtle printed lettering along the strap */}
        <text className="id-lanyard-strap-text" dy="2.5">
          <textPath href="#id-lanyard-text-curve" startOffset="12%">
            SIDDARTHA KAILASA · STUDIO PASS
          </textPath>
        </text>
      </svg>

      {/* Physics-driven Badge Rig with Metal Clasp physically bolted to the top slot */}
      <div ref={badgeRigRef} className="id-badge-rig">
        <svg className="id-badge-clasp" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="id-clasp-steel" x1="14" y1="12" x2="34" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#585C64" />
              <stop offset="36%" stopColor="#EEF1F5" />
              <stop offset="70%" stopColor="#9DA3AD" />
              <stop offset="100%" stopColor="#464A52" />
            </linearGradient>
          </defs>
          {/* Matte black crimp collar */}
          <rect
            x="10.5"
            y="2"
            width="27"
            height="13"
            rx="3.5"
            fill="#151518"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1"
          />
          {/* Brushed steel split D-ring */}
          <rect
            x="16.5"
            y="13.5"
            width="15"
            height="11"
            rx="5.5"
            stroke="url(#id-clasp-steel)"
            strokeWidth="3"
          />
          {/* Swivel lobster hook physically entering the card slot */}
          <path
            d="M19.5 23.5 L28.5 23.5 L29.5 36.5 C29.5 41.5 18.5 41.5 18.5 36.5 Z"
            fill="#C4C9D2"
            stroke="#4D5159"
            strokeWidth="0.9"
          />
          <circle cx="24" cy="35" r="2.3" fill="#232327" />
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
                <span>2026</span>
              </div>

              <div className="id-badge-portrait-frame">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Siddartha Kailasa"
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
                >
                  VIEW CONTACT
                </button>
                <button
                  type="button"
                  className="id-badge-flip-btn"
                  onClick={toggleFlip}
                  aria-label="Flip ID card to view contact details"
                >
                  <RotateCw size={13} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ================= BACK FACE ================= */}
            <div className="id-badge-face id-badge-back" aria-hidden={!isFlipped}>
              <div className="id-badge-slot" aria-hidden="true" />
              <div className="id-badge-glare" aria-hidden="true" />

              <div className="id-badge-top-meta">
                <span>CREDENTIALS</span>
                <span>KS-026</span>
              </div>

              <div className="id-badge-back-header">
                <div className="id-badge-back-name">{PERSONAL_INFO.name}</div>
                <div className="id-badge-back-sub">
                  B.Tech CSE (AI &amp; ML)
                </div>
              </div>

              <div className="id-badge-contact-list">
                <button
                  type="button"
                  className="id-badge-contact-row"
                  onClick={() => handleCopy('email', PERSONAL_INFO.contact.email)}
                  title="Copy email address"
                >
                  <span className="id-badge-contact-label">EMAIL</span>
                  <span className="id-badge-contact-value">
                    {copiedField === 'email'
                      ? 'Copied to clipboard'
                      : PERSONAL_INFO.contact.email}
                  </span>
                  <span className="id-badge-contact-icon" aria-hidden="true">
                    {copiedField === 'email' ? (
                      <Check size={12} strokeWidth={2.6} />
                    ) : (
                      <Copy size={12} strokeWidth={2.2} />
                    )}
                  </span>
                </button>

                <a
                  href={PERSONAL_INFO.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="id-badge-contact-row"
                >
                  <span className="id-badge-contact-label">GITHUB</span>
                  <span className="id-badge-contact-value">@kailasasiddartha</span>
                  <span className="id-badge-contact-icon" aria-hidden="true">
                    <ExternalLink size={12} strokeWidth={2.2} />
                  </span>
                </a>

                <a
                  href={PERSONAL_INFO.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="id-badge-contact-row"
                >
                  <span className="id-badge-contact-label">LINKEDIN</span>
                  <span className="id-badge-contact-value">in/siddarthakailasa</span>
                  <span className="id-badge-contact-icon" aria-hidden="true">
                    <ExternalLink size={12} strokeWidth={2.2} />
                  </span>
                </a>
              </div>

              <div className="id-badge-back-bottom">
                <div className="id-badge-qr-wrap" aria-label="QR code for GitHub profile">
                  <svg
                    viewBox="0 0 21 21"
                    className="id-badge-qr-svg"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    <rect width="21" height="21" fill="#FFFFFF" />
                    {qrMatrix.map((row, rIdx) =>
                      row.map((filled, cIdx) =>
                        filled ? (
                          <rect
                            key={`${rIdx}-${cIdx}`}
                            x={cIdx}
                            y={rIdx}
                            width="1"
                            height="1"
                            fill="#141414"
                          />
                        ) : null
                      )
                    )}
                  </svg>
                </div>

                <div className="id-badge-back-meta">
                  <span className="id-badge-meta-title">Open to Build</span>
                  <span className="id-badge-meta-coord">SYSTEMS · AI · WEB</span>
                </div>

                <button
                  type="button"
                  className="id-badge-flip-btn"
                  onClick={toggleFlip}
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
