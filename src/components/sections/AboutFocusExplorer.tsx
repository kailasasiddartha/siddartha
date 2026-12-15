import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Cpu, Globe, Layers, Shield, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS_DATA, PROJECTS_DATA } from '../../config/portfolioData';
import { FocusAreaId } from '../../types';

interface AboutFocusExplorerProps {
  selectedId: FocusAreaId;
  onSelectId: (id: FocusAreaId) => void;
  onOpenProjects?: (projectId?: string) => void;
}

export interface FocusLens {
  id: FocusAreaId;
  code: string;
  label: string;
  rowTitle: string;
  shortDesc: string;
  accent: string;
  softBg: string;
  icon: React.ReactNode;
  summary: string;
  approach: string;
  capabilities: string[];
  projectIds: string[];
  achievementIds?: string[];
}

export const FOCUS_LENSES: FocusLens[] = [
  {
    id: 'ai',
    code: '01',
    label: 'AI & Agents',
    rowTitle: 'AI/ML & AGENTIC AI',
    shortDesc: 'Multimodal perception, autonomous agents, and synthetic data generation pipelines.',
    accent: 'var(--color-green)',
    softBg: 'var(--accent-soft)',
    icon: <Cpu size={15} aria-hidden="true" />,
    summary:
      'Multimodal perception pipelines, privacy-preserving synthetic data generation, and applied agent workflows built for measurable real-world utility.',
    approach: 'From messy real-world signals to structured, privacy-aware inference.',
    capabilities: ['Multimodal Gemini', 'Synthetic Cohorts', 'Agentic Workflows', 'React & TypeScript'],
    projectIds: ['earth-lens', 'healthgrid'],
    achievementIds: ['achieve-healthgrid', 'achieve-earthlens'],
  },
  {
    id: 'web',
    code: '02',
    label: 'Full-Stack Web',
    rowTitle: 'FULL-STACK WEB DEVELOPMENT',
    shortDesc: 'Progressive web applications, interactive real-time interfaces, and modern React architectures.',
    accent: 'var(--color-blue)',
    softBg: 'var(--color-blue-soft)',
    icon: <Globe size={15} aria-hidden="true" />,
    summary:
      'Responsive single-page apps, real-time turn synchronization, and interactive educational interfaces built for speed and accessibility.',
    approach: 'Fast client feedback loops backed by real-time cloud state.',
    capabilities: ['React & TypeScript', 'Firebase Real-Time', 'Accessible UI', 'Vite Tooling'],
    projectIds: ['ghost-queue', 'finteens'],
  },
  {
    id: 'systems',
    code: '03',
    label: 'Systems & Security',
    rowTitle: 'SYSTEMS & SECURITY',
    shortDesc: 'Linux behavioral observation, threat modeling, and foundational systems engineering.',
    accent: 'var(--color-red)',
    softBg: 'rgba(217, 48, 37, 0.1)',
    icon: <Shield size={15} aria-hidden="true" />,
    summary:
      'Edge Linux behavioral observation, BOLA/IDOR detection, and human-governed containment backed by a SHA-256 tamper-evident audit ledger.',
    approach: 'Observe live system state, propose the smallest safe fix, confirm before acting.',
    capabilities: ['Python & Next.js', 'Linux Containment', 'BOLA/IDOR Detection', 'SHA-256 Audit Ledger'],
    projectIds: ['kavacha'],
  },
  {
    id: 'graphics',
    code: '04',
    label: '3D & Simulation',
    rowTitle: 'APPLIED EXPERIMENTATION & 3D',
    shortDesc: 'Rapid hackathon prototyping, WebGL2 particle drift simulation, and turning ideas into working software.',
    accent: 'var(--color-yellow)',
    softBg: 'var(--color-yellow-soft)',
    icon: <Layers size={15} aria-hidden="true" />,
    summary:
      'Hardware-accelerated WebGL2 particle drift simulation, multi-pass analysis modes, and spatial coastal visualization in plain Three.js.',
    approach: 'Turn high-density GPU telemetry into clear, explorable visual views.',
    capabilities: ['Three.js & WebGL2', '262K+ GPU Particles', 'HDR Reflections', 'Guided Story Views'],
    projectIds: ['aavarta'],
  },
];

export const AboutFocusExplorer: React.FC<AboutFocusExplorerProps> = ({
  selectedId,
  onSelectId,
  onOpenProjects,
}) => {
  const stackRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [barGeo, setBarGeo] = useState<{ top: number; height: number }>({
    top: 0,
    height: 180,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragTop, setDragTop] = useState<number | null>(null);
  const dragMetaRef = useRef<{
    startClientY: number;
    startBarTop: number;
    maxTop: number;
  } | null>(null);

  const measureActiveRow = useCallback(() => {
    const idx = FOCUS_LENSES.findIndex((l) => l.id === selectedId);
    const activeEl = rowRefs.current[idx >= 0 ? idx : 0];
    if (!activeEl) return;
    setBarGeo({
      top: activeEl.offsetTop,
      height: activeEl.offsetHeight,
    });
  }, [selectedId]);

  useLayoutEffect(() => {
    measureActiveRow();
  }, [measureActiveRow]);

  useEffect(() => {
    const onResize = () => measureActiveRow();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measureActiveRow]);

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow clicking buttons/links inside active row without starting a drag
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;

    const stackEl = stackRef.current;
    if (!stackEl) return;

    e.preventDefault();
    const lastRow = rowRefs.current[FOCUS_LENSES.length - 1];
    const maxTop = lastRow ? lastRow.offsetTop : Math.max(0, stackEl.offsetHeight - 64);
    dragMetaRef.current = {
      startClientY: e.clientY,
      startBarTop: barGeo.top,
      maxTop,
    };
    setIsDragging(true);
    setDragTop(barGeo.top);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragMetaRef.current) return;
    const { startClientY, startBarTop } = dragMetaRef.current;
    const lastRow = rowRefs.current[FOCUS_LENSES.length - 1];
    const dynamicMaxTop = lastRow ? lastRow.offsetTop : dragMetaRef.current.maxTop;
    const rawTop = startBarTop + (e.clientY - startClientY);
    const clampedTop = Math.max(0, Math.min(dynamicMaxTop, rawTop));
    setDragTop(clampedTop);

    // Find which row is closest to the dragged glass bar's top/center
    const barCenter = clampedTop + barGeo.height * 0.45;
    let closestIdx = 0;
    let minDist = Infinity;
    rowRefs.current.forEach((el, idx) => {
      if (!el) return;
      const center = el.offsetTop + el.offsetHeight / 2;
      const dist = Math.abs(barCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });

    const targetLens = FOCUS_LENSES[closestIdx];
    if (targetLens && targetLens.id !== selectedId) {
      onSelectId(targetLens.id);
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    setDragTop(null);
    dragMetaRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    measureActiveRow();
  };

  const selectByIndex = (idx: number) => {
    const normalized = (idx + FOCUS_LENSES.length) % FOCUS_LENSES.length;
    onSelectId(FOCUS_LENSES[normalized].id);
    rowRefs.current[normalized]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      selectByIndex(idx + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      selectByIndex(idx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectByIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectByIndex(FOCUS_LENSES.length - 1);
    }
  };

  const currentTop = isDragging && dragTop !== null ? dragTop : barGeo.top;

  return (
    <div className="blueprint-matrix-shell">
      <div className="blueprint-matrix-header">
        <Sparkles size={13} color="var(--color-green)" aria-hidden="true" />
        <span>OPTICAL SLIDING GLASS READING BAR · DRAG BAR OR CLICK ANY ROW</span>
      </div>

      <div className="blueprint-drafting-stage">
        <div
          ref={stackRef}
          className="blueprint-rows-stack"
          role="tablist"
          aria-label="Engineering focus matrix"
        >
          {/* Continuous Draggable Optical Glass Bar + Steel Rail Carriages */}
          <div
            className={`optical-glass-bar ${isDragging ? 'is-dragging' : ''}`}
            style={{
              transform: `translateY(${currentTop}px)`,
              height: `${barGeo.height + 6}px`,
            }}
            onPointerDown={handleBarPointerDown}
            onPointerMove={handleBarPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            title="Drag optical reading bar up or down"
          >
            <span className="optical-carriage optical-carriage-left">
              <span className="optical-carriage-screw optical-screw-top" />
              <span className="optical-thumbscrew" />
              <span className="optical-carriage-screw optical-screw-bot" />
            </span>
            <span className="optical-glass-pane" />
            <span className="optical-carriage optical-carriage-right">
              <span className="optical-carriage-screw optical-screw-top" />
              <span className="optical-thumbscrew" />
              <span className="optical-carriage-screw optical-screw-bot" />
            </span>
          </div>

          {FOCUS_LENSES.map((lens, idx) => {
            const isSelected = lens.id === selectedId;
            const linkedProjects = PROJECTS_DATA.filter((p) =>
              lens.projectIds.includes(p.id)
            );
            const linkedAchievements = ACHIEVEMENTS_DATA.filter((a) =>
              lens.achievementIds?.includes(a.id)
            );

            return (
              <div
                key={lens.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                onClick={() => !isSelected && onSelectId(lens.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`blueprint-row ${isSelected ? 'is-under-glass' : ''}`}
                style={{ '--row-accent': lens.accent } as React.CSSProperties}
              >
                <div className="blueprint-row-inner">
                  {isSelected ? (
                    <div className="blueprint-active-grid">
                      <div className="blueprint-active-left">
                        <div className="blueprint-active-title-row">
                          <span className="blueprint-row-code">{lens.code}</span>
                          <span className="blueprint-row-sep">|</span>
                          <span className="blueprint-row-title">{lens.rowTitle}</span>
                          <span className="blueprint-active-tag" style={{ color: lens.accent }}>
                            — ACTIVE FOCUS LENS
                          </span>
                        </div>

                        <div className="blueprint-active-approach">{lens.approach}</div>
                        <p className="blueprint-active-summary">{lens.summary}</p>

                        <div className="blueprint-active-caps">
                          {lens.capabilities.map((cap) => (
                            <span key={cap} className="blueprint-cap-pill">
                              {cap}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="blueprint-active-right">
                        <div className="blueprint-built-label">BUILT IN THIS AREA</div>
                        <div className="blueprint-built-list">
                          {linkedProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenProjects?.(proj.id);
                              }}
                              className="blueprint-project-btn"
                            >
                              <div>
                                <div className="blueprint-project-name">{proj.title}</div>
                                <div className="blueprint-project-cat">{proj.category}</div>
                              </div>
                              <ArrowUpRight size={14} style={{ color: lens.accent }} aria-hidden="true" />
                            </button>
                          ))}
                        </div>

                        {linkedAchievements.length > 0 && (
                          <div className="blueprint-awards-list">
                            {linkedAchievements.map((ach) => (
                              <div key={ach.id} className="blueprint-award-line">
                                <strong>{ach.awardBadge}</strong> · {ach.event}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="blueprint-compact-row">
                      <div className="blueprint-compact-left">
                        <span className="blueprint-row-code">{lens.code}</span>
                        <span className="blueprint-row-sep">|</span>
                        <div>
                          <div className="blueprint-row-title">{lens.rowTitle}</div>
                          <div className="blueprint-compact-desc">{lens.shortDesc}</div>
                        </div>
                      </div>
                      <ArrowUpRight size={15} className="blueprint-compact-arrow" aria-hidden="true" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
