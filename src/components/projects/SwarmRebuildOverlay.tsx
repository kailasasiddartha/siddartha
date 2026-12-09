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

export type SwarmStage = 'box' | 'content' | 'tags' | 'links';

interface SwarmTask {
  targetIdx: number;
  stage: SwarmStage;
  cursorIdx: number;
  actionText: string;
  triggerAt: number;
  x: number;
  y: number;
  rect: { left: number; top: number; width: number; height: number };
}

interface SwarmRebuildOverlayProps {
  containerRef: React.RefObject<HTMLDivElement>;
  totalCards: number;
  onAdvanceStage: (targetIdx: number, stage: SwarmStage) => void;
  onComplete: () => void;
}

export const SwarmRebuildOverlay: React.FC<SwarmRebuildOverlayProps> = ({
  containerRef,
  totalCards,
  onAdvanceStage,
  onComplete,
}) => {
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rippleLayerRef = useRef<HTMLDivElement | null>(null);
  const selectBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      for (let i = 0; i <= totalCards; i++) {
        onAdvanceStage(i, 'links');
      }
      onComplete();
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let containerWidth = 0;
    let tasks: SwarmTask[] = [];
    let restPositions: { x: number; y: number }[] = [];

    const measureTargets = () => {
      const containerRect = container.getBoundingClientRect();
      containerWidth = containerRect.width;
      const maxBadgeX = Math.max(8, containerWidth - 172);
      const clampX = (x: number) => Math.min(Math.max(8, x), maxBadgeX);

      const relRect = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - containerRect.left,
          top: r.top - containerRect.top,
          width: r.width,
          height: r.height,
        };
      };

      const nextTasks: SwarmTask[] = [];

      // Hero target (index 0)
      const heroEl = container.querySelector<HTMLElement>('[data-swarm-box="0"]');
      if (heroEl) {
        const rr = relRect(heroEl);
        nextTasks.push({
          targetIdx: 0,
          stage: 'box',
          cursorIdx: 0,
          actionText: 'Systems · Header',
          triggerAt: 360,
          x: clampX(rr.left + Math.min(220, rr.width * 0.45)),
          y: rr.top + 52,
          rect: rr,
        });
      }

      // Card targets (indices 1..totalCards) built progressively: box -> content -> tags -> links
      for (let i = 1; i <= totalCards; i++) {
        const boxEl = container.querySelector<HTMLElement>(`[data-swarm-box="${i}"]`);
        if (!boxEl) continue;
        const boxR = relRect(boxEl);
        const baseTime = 700 + (i - 1) * 520;
        const cA = (i - 1) % SWARM_CURSORS.length;
        const cB = i % SWARM_CURSORS.length;
        const cC = (i + 1) % SWARM_CURSORS.length;
        const cD = (i + 2) % SWARM_CURSORS.length;

        nextTasks.push({
          targetIdx: i,
          stage: 'box',
          cursorIdx: cA,
          actionText: `${SWARM_CURSORS[cA].label} · Drawing box`,
          triggerAt: baseTime,
          x: clampX(boxR.left + boxR.width * 0.25),
          y: boxR.top + 32,
          rect: boxR,
        });

        const contentEl = boxEl.querySelector<HTMLElement>('[data-swarm-part="content"]');
        const contentR = contentEl ? relRect(contentEl) : boxR;
        nextTasks.push({
          targetIdx: i,
          stage: 'content',
          cursorIdx: cB,
          actionText: `${SWARM_CURSORS[cB].label} · Adding copy`,
          triggerAt: baseTime + 280,
          x: clampX(contentR.left + contentR.width * 0.55),
          y: contentR.top + Math.min(72, contentR.height * 0.45),
          rect: contentR,
        });

        const tagsEl = boxEl.querySelector<HTMLElement>('[data-swarm-part="tags"]');
        const tagsR = tagsEl ? relRect(tagsEl) : boxR;
        nextTasks.push({
          targetIdx: i,
          stage: 'tags',
          cursorIdx: cC,
          actionText: `${SWARM_CURSORS[cC].label} · Adding tags`,
          triggerAt: baseTime + 560,
          x: clampX(tagsR.left + Math.min(180, tagsR.width * 0.5)),
          y: tagsR.top + tagsR.height * 0.5,
          rect: tagsR,
        });

        const linksEl = boxEl.querySelector<HTMLElement>('[data-swarm-part="links"]');
        const linksR = linksEl ? relRect(linksEl) : boxR;
        nextTasks.push({
          targetIdx: i,
          stage: 'links',
          cursorIdx: cD,
          actionText: `${SWARM_CURSORS[cD].label} · Linking repos`,
          triggerAt: baseTime + 840,
          x: clampX(linksR.left + Math.min(150, linksR.width * 0.48)),
          y: linksR.top + linksR.height * 0.55,
          rect: linksR,
        });
      }

      tasks = nextTasks;
      restPositions = SWARM_CURSORS.map((_, idx) => ({
        x: idx % 2 === 0 ? -48 : containerWidth + 48,
        y: 80 + idx * 140,
      }));
    };

    measureTargets();

    if (tasks.length === 0) {
      onComplete();
      return;
    }

    const resizeObserver = new ResizeObserver(measureTargets);
    resizeObserver.observe(container);
    let fontsCancelled = false;
    document.fonts?.ready.then(() => {
      if (!fontsCancelled) measureTargets();
    });

    const lastTrigger = Math.max(...tasks.map((t) => t.triggerAt));
    const totalDuration = lastTrigger + 850;
    const triggered = new Set<number>();
    const rippleTimers = new Set<number>();
    const startTime = performance.now();
    let rafId = 0;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const spawnRipple = (x: number, y: number, color: string) => {
      const layer = rippleLayerRef.current;
      if (!layer) return;
      const ring = document.createElement('span');
      ring.className = 'swarm-click-ripple';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.borderColor = color;
      layer.appendChild(ring);
      const timerId = window.setTimeout(() => {
        rippleTimers.delete(timerId);
        ring.remove();
      }, 650);
      rippleTimers.add(timerId);
    };

    const flashSelectionBox = (
      rect: { left: number; top: number; width: number; height: number },
      color: string
    ) => {
      const box = selectBoxRef.current;
      if (!box) return;
      box.style.left = `${rect.left}px`;
      box.style.top = `${rect.top}px`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;
      box.style.borderColor = color;
      box.style.opacity = '0.9';
    };

    const frame = (now: number) => {
      const elapsed = now - startTime;

      tasks.forEach((task, tIdx) => {
        if (elapsed >= task.triggerAt && !triggered.has(tIdx)) {
          triggered.add(tIdx);
          onAdvanceStage(task.targetIdx, task.stage);
          spawnRipple(task.x, task.y, SWARM_CURSORS[task.cursorIdx].color);
          flashSelectionBox(task.rect, SWARM_CURSORS[task.cursorIdx].color);
        }
      });

      if (elapsed > lastTrigger + 260 && selectBoxRef.current) {
        selectBoxRef.current.style.opacity = '0';
      }

      SWARM_CURSORS.forEach((cursor, cIdx) => {
        const el = cursorRefs.current[cIdx];
        const labelEl = labelRefs.current[cIdx];
        if (!el) return;

        const own = tasks
          .filter((t) => t.cursorIdx === cIdx)
          .sort((a, b) => a.triggerAt - b.triggerAt);
        if (own.length === 0) {
          el.style.opacity = '0';
          return;
        }

        const startPt = restPositions[cIdx];
        let x = startPt.x;
        let y = startPt.y;
        let opacity = 1;
        let scale = 1;
        let actionText = cursor.label;

        if (elapsed < own[0].triggerAt) {
          const p = Math.min(1, Math.max(0, elapsed / own[0].triggerAt));
          const e = easeInOutCubic(p);
          const arcLift = Math.sin(p * Math.PI) * (cIdx % 2 === 0 ? -28 : 28);
          x = startPt.x + (own[0].x - startPt.x) * e;
          y = startPt.y + (own[0].y - startPt.y) * e + arcLift;
          opacity = Math.min(1, p * 3.2);
          actionText = own[0].actionText;
        } else {
          let activeIdx = own.length - 1;
          for (let i = 0; i < own.length - 1; i++) {
            if (elapsed < own[i + 1].triggerAt) {
              activeIdx = i;
              break;
            }
          }

          const current = own[activeIdx];
          const next = own[activeIdx + 1];

          if (next) {
            const segDur = next.triggerAt - current.triggerAt;
            const p = Math.min(1, Math.max(0, (elapsed - current.triggerAt) / segDur));
            scale = p < 0.16 ? 0.82 : 1;
            const moveP = Math.max(0, (p - 0.14) / 0.86);
            const e = easeInOutCubic(moveP);
            const arcLift = Math.sin(moveP * Math.PI) * (cIdx % 2 === 0 ? -22 : 22);
            x = current.x + (next.x - current.x) * e;
            y = current.y + (next.y - current.y) * e + arcLift;
            actionText = p < 0.2 ? current.actionText : next.actionText;
          } else {
            const after = elapsed - current.triggerAt;
            scale = after < 140 ? 0.82 : 1;
            actionText = current.actionText;
            const exitStart = 280;
            if (after > exitStart) {
              const exitP = Math.min(1, (after - exitStart) / 520);
              const e = easeInOutCubic(exitP);
              const exitX = cIdx % 2 === 0 ? -60 : containerWidth + 60;
              x = current.x + (exitX - current.x) * e;
              y = current.y - 45 * e;
              opacity = 1 - exitP;
            } else {
              x = current.x;
              y = current.y;
            }
          }
        }

        if (labelEl && labelEl.textContent !== actionText) {
          labelEl.textContent = actionText;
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
    return () => {
      fontsCancelled = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      rippleTimers.forEach((id) => window.clearTimeout(id));
      rippleTimers.clear();
      if (rippleLayerRef.current) {
        rippleLayerRef.current.replaceChildren();
      }
    };
  }, [containerRef, totalCards, onAdvanceStage, onComplete]);

  return (
    <div className="swarm-overlay-layer" aria-hidden="true">
      {/* Transient click ripples */}
      <div ref={rippleLayerRef} className="swarm-ripple-layer" />

      {/* Active design-tool selection bounding box with 4 corner handles */}
      <div ref={selectBoxRef} className="swarm-selection-box">
        <span className="swarm-handle swarm-handle-tl" />
        <span className="swarm-handle swarm-handle-tr" />
        <span className="swarm-handle swarm-handle-bl" />
        <span className="swarm-handle swarm-handle-br" />
      </div>

      {/* Multiplayer cursors */}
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
            ref={(el) => {
              labelRefs.current[idx] = el;
            }}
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
