import React, { useRef } from 'react';
import { ArrowUpRight, Cpu, Globe, Layers, Shield, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS_DATA, PROJECTS_DATA } from '../../config/portfolioData';
import { FocusAreaId } from '../../types';

interface AboutFocusExplorerProps {
  selectedId: FocusAreaId;
  onSelectId: (id: FocusAreaId) => void;
  onOpenProjects?: (projectId?: string) => void;
}

interface FocusLens {
  id: FocusAreaId;
  label: string;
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
    label: 'AI & Agents',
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
    label: 'Full-Stack Web',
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
    label: 'Systems & Security',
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
    label: '3D & Simulation',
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
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectTabByIndex = (idx: number) => {
    const normalized = (idx + FOCUS_LENSES.length) % FOCUS_LENSES.length;
    onSelectId(FOCUS_LENSES[normalized].id);
    tabRefs.current[normalized]?.focus();
    tabRefs.current[normalized]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTabByIndex(idx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTabByIndex(idx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTabByIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTabByIndex(FOCUS_LENSES.length - 1);
    }
  };

  const activeLens = FOCUS_LENSES.find((l) => l.id === selectedId) ?? FOCUS_LENSES[0];

  return (
    <div className="focus-explorer-card spotlight-surface reveal-card">
      <div className="focus-explorer-top">
        <div className="focus-explorer-heading">
          <Sparkles size={14} color="var(--color-green)" aria-hidden="true" />
          <span>
            Engineering Focus Explorer —{' '}
            <strong style={{ color: activeLens.accent }}>
              ACTIVE LENS: {activeLens.label.toUpperCase()}
            </strong>
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Engineering focus areas"
          className="focus-explorer-tablist visually-hidden"
        >
          {FOCUS_LENSES.map((lens, idx) => {
            const isSelected = lens.id === selectedId;
            return (
              <button
                key={lens.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`focus-tab-${lens.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelectId(lens.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="focus-explorer-tab"
              >
                {lens.label}
              </button>
            );
          })}
        </div>
      </div>

      {FOCUS_LENSES.map((lens) => {
        const isSelected = lens.id === selectedId;
        const linkedProjects = PROJECTS_DATA.filter((p) => lens.projectIds.includes(p.id));
        const linkedAchievements = ACHIEVEMENTS_DATA.filter((a) =>
          lens.achievementIds?.includes(a.id)
        );

        return (
          <div
            key={lens.id}
            role="tabpanel"
            aria-labelledby={`focus-tab-${lens.id}`}
            hidden={!isSelected}
          >
            <div className="focus-explorer-panel">
              <div className="focus-explorer-main">
                <div className="focus-explorer-approach" style={{ color: lens.accent }}>
                  {lens.approach}
                </div>
                <p className="focus-explorer-summary">{lens.summary}</p>
                <div className="focus-explorer-caps">
                  {lens.capabilities.map((cap) => (
                    <span key={cap} className="focus-explorer-cap">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="focus-explorer-links">
                <div className="focus-explorer-sublabel">Built in this area</div>
                <div className="focus-explorer-projects">
                  {linkedProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onOpenProjects?.(proj.id)}
                      className="focus-explorer-project-btn"
                    >
                      <div>
                        <div className="focus-explorer-project-title">{proj.title}</div>
                        <div className="focus-explorer-project-meta">{proj.category}</div>
                      </div>
                      <ArrowUpRight size={15} style={{ color: lens.accent }} aria-hidden="true" />
                    </button>
                  ))}
                </div>

                {linkedAchievements.length > 0 && (
                  <div className="focus-explorer-awards">
                    {linkedAchievements.map((ach) => (
                      <span
                        key={ach.id}
                        className="focus-explorer-award-pill"
                        style={{
                          background: lens.softBg,
                          color: lens.accent,
                        }}
                      >
                        {ach.awardBadge} · {ach.event}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
