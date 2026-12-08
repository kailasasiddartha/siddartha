import React, { useEffect, useRef } from 'react';

interface CursorDef {
  id: string;
  label: string;
  color: string;
}

const SWARM_CURSORS: CursorDef[] = [
  { id: 'green', label: 'Systems', color: 'var(--color-green)' },
  { id: 'red', label: 'Security', color: 'var(--color-red)' },
  { id: 'yellow', label: 'Builder', color: 'var(--color-yellow)' },
  { id: 'blue', label: 'Interface', color: 'var(--color-blue)' },
];

interface SwarmRebuildOverlayProps {
  runId: number;
  containerRef: React.RefObject<HTMLDivElement>;
  totalTargets: number;
  onRevealTarget: (index: number) => void;
  onComplete: () => void;
}

interface Waypoint {
  cursorIdx: number;
  targetIdx: number;
  revealAt: number;
}

export const SwarmRebuildOverlay: React.FC<SwarmRebuildOverlayProps> = ({
  runId,
  containerRef,
  totalTargets,
  onRevealTarget,
  onComplete,
}) => {
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (runId === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      for (let i = 0; i < totalTargets; i++) onRevealTarget(i);
      onComplete();
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const targetEls = Array.from(
      container.querySelectorAll<HTMLElement>('[data-swarm-target]')
    );
    if (targetEls.length === 0) {
      onComplete();
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const coords = targetEls.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - containerRect.left + Math.min(r.width * 0.48, 160),
        y: r.top - containerRect.top + Math.min(r.height * 0.35, 72),
      };
    });

    const waypoints: Waypoint[] = targetEls.map((_, idx) => ({
      cursorIdx: idx % SWARM_CURSORS.length,
      targetIdx: idx,
      revealAt: 220 + idx * 230,
    }));

    const totalDuration = 220 + targetEls.length * 230 + 480;
    const revealed = new Set<number>();
    const startTime = performance.now();
    let rafId = 0;

    const restPositions = SWARM_CURSORS.map((_, idx) => ({
      x: idx % 2 === 0 ? -40 : containerRect.width + 40,
      y: 60 + idx * 95,
    }));

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const frame = (now: number) => {
      const elapsed = now - startTime;

      waypoints.forEach((wp) => {
        if (elapsed >= wp.revealAt && !revealed.has(wp.targetIdx)) {
          revealed.add(wp.targetIdx);
          onRevealTarget(wp.targetIdx);
        }
      });

      SWARM_CURSORS.forEach((_, cIdx) => {
        const el = cursorRefs.current[cIdx];
        if (!el) return;

        const ownWaypoints = waypoints.filter((w) => w.cursorIdx === cIdx);
        if (ownWaypoints.length === 0) {
          el.style.opacity = '0';
          return;
        }

        const startPt = restPositions[cIdx];
        let x = startPt.x;
        let y = startPt.y;
        let opacity = 1;
        let scale = 1;

        if (elapsed < ownWaypoints[0].revealAt) {
          const p = Math.min(1, Math.max(0, elapsed / ownWaypoints[0].revealAt));
          const e = easeOutCubic(p);
          const dest = coords[ownWaypoints[0].targetIdx];
          x = startPt.x + (dest.x - startPt.x) * e;
          y = startPt.y + (dest.y - startPt.y) * e;
          opacity = Math.min(1, p * 3);
        } else {
          let activeIdx = ownWaypoints.length - 1;
          for (let i = 0; i < ownWaypoints.length - 1; i++) {
            if (elapsed < ownWaypoints[i + 1].revealAt) {
              activeIdx = i;
              break;
            }
          }

          const currentWp = ownWaypoints[activeIdx];
          const nextWp = ownWaypoints[activeIdx + 1];
          const fromPt = coords[currentWp.targetIdx];

          if (nextWp) {
            const segDur = nextWp.revealAt - currentWp.revealAt;
            const p = Math.min(1, Math.max(0, (elapsed - currentWp.revealAt) / segDur));
            const clickPulse = p < 0.18 ? 0.86 : 1;
            scale = clickPulse;
            const moveP = Math.max(0, (p - 0.15) / 0.85);
            const e = easeOutCubic(moveP);
            const toPt = coords[nextWp.targetIdx];
            x = fromPt.x + (toPt.x - fromPt.x) * e;
            y = fromPt.y + (toPt.y - fromPt.y) * e;
          } else {
            const after = elapsed - currentWp.revealAt;
            scale = after < 120 ? 0.86 : 1;
            const exitStart = 180;
            if (after > exitStart) {
              const exitP = Math.min(1, (after - exitStart) / 360);
              const e = easeOutCubic(exitP);
              const exitX = cIdx % 2 === 0 ? -50 : containerRect.width + 50;
              x = fromPt.x + (exitX - fromPt.x) * e;
              y = fromPt.y - 30 * e;
              opacity = 1 - exitP;
            } else {
              x = fromPt.x;
              y = fromPt.y;
            }
          }
        }

        el.style.opacity = String(opacity);
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      });

      if (elapsed < totalDuration) {
        rafId = requestAnimationFrame(frame);
      } else {
        onComplete();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [runId, containerRef, totalTargets, onRevealTarget, onComplete]);

  return (
    <div className="swarm-overlay-layer" aria-hidden="true">
      {SWARM_CURSORS.map((cursor, idx) => (
        <div
          key={cursor.id}
          ref={(el) => {
            cursorRefs.current[idx] = el;
          }}
          className="swarm-cursor"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            style={{ display: 'block', flexShrink: 0 }}
          >
            <path
              d="M5.5 3.2L19.2 12.1L12.1 13.7L8.9 20.3L5.5 3.2Z"
              fill={cursor.color}
              stroke="var(--bg-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="swarm-cursor-badge"
            style={{ backgroundColor: cursor.color }}
          >
            {cursor.label}
          </span>
        </div>
      ))}
    </div>
  );
};
