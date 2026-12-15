import React, { useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS_DATA,
  EDUCATION_DATA,
  PROJECTS_DATA,
} from '../../config/portfolioData';
import {
  ArrowUpRight,
  CheckCircle,
  Cpu,
  Globe,
  Shield,
  Terminal,
} from 'lucide-react';

interface EducationSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

interface AppliedTrack {
  id: string;
  label: string;
  accent: string;
  note: string;
  bullets: string[];
  projectIds: string[];
}

interface RunwayPhase {
  id: string;
  label: string;
  window: string;
  status: string;
  tabColor: string;
  focusTitle: string;
  focusSummary: string;
  pillars: string[];
  tracks: AppliedTrack[];
}

const RUNWAY_PHASES: RunwayPhase[] = [
  {
    id: 'sem-1-2',
    label: 'SEM 1–2',
    window: '2025–26',
    status: 'Current Phase',
    tabColor: '#2563EB',
    focusTitle: 'Foundations + Early Shipped Prototypes',
    focusSummary:
      'Grounding in core programming and logic while building end-to-end hackathon applications in AI, real-time web systems, and browser 3D simulation.',
    pillars: ['Problem Solving & C/Python', 'Modern Web (React/TS)', 'GDGoC GRIET Participation'],
    tracks: [
      {
        id: 'y1-logic',
        label: 'C & Python Logic',
        accent: '#2563EB',
        note: 'First-year algorithmic foundations paired with rapid multimodal civic prototyping.',
        bullets: ['Problem Solving', 'Python Pipelines', 'CLI Prototyping'],
        projectIds: ['earth-lens'],
      },
      {
        id: 'y1-web',
        label: 'React & TypeScript',
        accent: '#16A34A',
        note: 'Building responsive React + TypeScript interfaces with real-time state and PWA support.',
        bullets: ['React + TS', 'Vite Tooling', 'PWA Workflows'],
        projectIds: ['ghost-queue', 'finteens'],
      },
      {
        id: 'y1-3d',
        label: 'WebGL2 & 3D',
        accent: '#7C3AED',
        note: 'Exploring GPU-accelerated coastal particle simulation with plain Three.js.',
        bullets: ['Three.js Shaders', 'Particle Drift', 'GPU Buffers'],
        projectIds: ['aavarta'],
      },
      {
        id: 'y1-hackathons',
        label: 'GDGoC Hackathons',
        accent: '#EA580C',
        note: 'Shipping functional prototypes under 24-hour sprint constraints with campus teams.',
        bullets: ['Rapid Sprints', 'TechSprint Top 10', 'Team Builds'],
        projectIds: ['earth-lens', 'healthgrid'],
      },
    ],
  },
  {
    id: 'sem-3-4',
    label: 'SEM 3–4',
    window: '2026–27',
    status: 'Upcoming',
    tabColor: '#16A34A',
    focusTitle: 'Algorithms, Operating Systems & Data Pipelines',
    focusSummary:
      'Deepening theoretical grounding in data structures, OS internals, and database design alongside Linux tooling and synthetic data experimentation.',
    pillars: ['Data Structures & Algorithms', 'OS & Linux Internals', 'DBMS & Backend Patterns'],
    tracks: [
      {
        id: 'y2-dsa',
        label: 'DSA & Complexity',
        accent: '#16A34A',
        note: 'Applying graph structures, statistical validation, and optimization to clinical datasets.',
        bullets: ['Graphs & Trees', 'Dynamic Prog', 'Data Validation'],
        projectIds: ['healthgrid'],
      },
      {
        id: 'y2-linux',
        label: 'Linux & OS Internals',
        accent: '#EA580C',
        note: 'Studying host telemetry, kernel-level containment, and reversible firewall rules.',
        bullets: ['Kernel Telemetry', 'nftables / iptables', 'Process Audit'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y2-dbms',
        label: 'DBMS & Real-Time',
        accent: '#2563EB',
        note: 'Designing atomic Firestore transactions and multi-language real-time sync.',
        bullets: ['Firestore Sync', 'Atomic Writes', 'Data Modeling'],
        projectIds: ['ghost-queue'],
      },
      {
        id: 'y2-causal',
        label: 'Causal & Privacy ML',
        accent: '#7C3AED',
        note: 'Generating privacy-preserving synthetic cohorts with Structural Causal Models.',
        bullets: ['SCM Steering', 'Copula Baseline', 'MIA Testing'],
        projectIds: ['healthgrid'],
      },
    ],
  },
  {
    id: 'sem-5-6',
    label: 'SEM 5–6',
    window: '2027–28',
    status: 'Planned',
    tabColor: '#F97316',
    focusTitle: 'Applied AI Systems, Security & Distributed Tooling',
    focusSummary:
      'Connecting systems architecture with multimodal machine learning inference, privacy-aware workflows, and practical community mentorship.',
    pillars: ['Multimodal ML Engineering', 'Systems Security Practice', 'Technical Community Lead'],
    tracks: [
      {
        id: 'y3-multimodal',
        label: 'Multimodal AI',
        accent: '#F97316',
        note: 'Deploying low-latency vision-language pipelines for real-time hazard classification.',
        bullets: ['Gemini Vision', 'Real-Time Triage', 'Edge Inference'],
        projectIds: ['earth-lens'],
      },
      {
        id: 'y3-soc',
        label: 'Host Defense & SOC',
        accent: '#16A34A',
        note: 'Building human-in-the-loop edge defense with tamper-evident SHA-256 audit ledgers.',
        bullets: ['BOLA/IDOR Trap', 'Human-in-Loop', 'SHA-256 Ledger'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y3-gpu',
        label: 'GPU Observability',
        accent: '#2563EB',
        note: 'Scaling real-time 262,144-particle coastal drift telemetry across 6 analytical views.',
        bullets: ['262K Particles', 'Multi-Pass HDR', 'Dispatch Views'],
        projectIds: ['aavarta'],
      },
      {
        id: 'y3-community',
        label: 'Community & Mentorship',
        accent: '#7C3AED',
        note: 'Leading technical workshops and mentoring student builders across campus tracks.',
        bullets: ['GDGoC Organizing', 'Workshop Ops', 'Peer Reviews'],
        projectIds: ['finteens'],
      },
    ],
  },
  {
    id: 'sem-7-8',
    label: 'SEM 7–8',
    window: '2028–29',
    status: 'Capstone',
    tabColor: '#7C3AED',
    focusTitle: 'Research Capstone & Production Systems Engineering',
    focusSummary:
      'Completing the B.Tech thesis and graduating with a verified body of real-world engineering builds and collaborative open systems.',
    pillars: ['B.Tech Engineering Capstone', 'Systems Architecture', 'Graduation · 2029'],
    tracks: [
      {
        id: 'y4-capstone',
        label: 'AI Systems Capstone',
        accent: '#7C3AED',
        note: 'Synthesizing empirical ML evaluation and production web interfaces for thesis work.',
        bullets: ['End-to-End ML', 'Empirical Eval', 'Production APIs'],
        projectIds: ['healthgrid', 'earth-lens'],
      },
      {
        id: 'y4-edge',
        label: 'Resilient Edge Infra',
        accent: '#EA580C',
        note: 'Hardening autonomous Raspberry Pi and Linux edge deployments with TTL auto-rollback.',
        bullets: ['Auto-Rollback', 'Zero-Trust Edge', 'Raspberry Pi'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y4-apps',
        label: 'Interactive Web Apps',
        accent: '#16A34A',
        note: 'Shipping accessible, localized, offline-capable web products for real-world users.',
        bullets: ['Accessible UI', 'Multi-Language', 'Offline-First'],
        projectIds: ['ghost-queue', 'finteens'],
      },
      {
        id: 'y4-research',
        label: 'Research & Open Source',
        accent: '#2563EB',
        note: 'Documenting systems architecture, simulation tooling, and open engineering artifacts.',
        bullets: ['Technical Writing', 'Architecture', '2029 Graduation'],
        projectIds: ['aavarta'],
      },
    ],
  },
];

const MINI_SPINE_COLORS: Record<string, string> = {
  'earth-lens': '#18181B',
  healthgrid: '#B91C1C',
  'ghost-queue': '#0F172A',
  finteens: '#EAB308',
  aavarta: '#1D4ED8',
  kavacha: '#14532D',
};

const SPIRAL_LOOPS = Array.from({ length: 13 }, (_, idx) => idx);

interface TurningState {
  fromPhase: RunwayPhase;
  toPhase: RunwayPhase;
  direction: 'forward' | 'backward';
  key: number;
}

export const EducationSection: React.FC<EducationSectionProps> = ({
  onOpenProjects,
}) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(RUNWAY_PHASES[0].id);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(RUNWAY_PHASES[0].tracks[0].id);
  const [turningState, setTurningState] = useState<TurningState | null>(null);
  const turnTimerRef = useRef<number | null>(null);

  const activePhaseIndex = RUNWAY_PHASES.findIndex((p) => p.id === selectedPhaseId);
  const activePhase = RUNWAY_PHASES[activePhaseIndex] ?? RUNWAY_PHASES[0];
  const awardCount = ACHIEVEMENTS_DATA.filter((a) => a.category === 'Competition Award').length;
  const primaryEdu = EDUCATION_DATA[0];

  useEffect(() => {
    return () => {
      if (turnTimerRef.current !== null) {
        window.clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  const handleSelectPhase = (phaseId: string, targetIdx: number) => {
    if (phaseId === selectedPhaseId || turningState) return;
    const fromPhase = activePhase;
    const toPhase = RUNWAY_PHASES[targetIdx] ?? activePhase;
    const direction = targetIdx > activePhaseIndex ? 'forward' : 'backward';

    setSelectedPhaseId(phaseId);
    setSelectedTrackId(toPhase.tracks[0].id);
    setTurningState({
      fromPhase,
      toPhase,
      direction,
      key: Date.now(),
    });

    if (turnTimerRef.current !== null) {
      window.clearTimeout(turnTimerRef.current);
    }
    turnTimerRef.current = window.setTimeout(() => {
      setTurningState(null);
    }, 760);
  };

  const handleTurnNext = () => {
    if (activePhaseIndex < RUNWAY_PHASES.length - 1) {
      const nextIdx = activePhaseIndex + 1;
      handleSelectPhase(RUNWAY_PHASES[nextIdx].id, nextIdx);
    }
  };

  const handleTurnPrev = () => {
    if (activePhaseIndex > 0) {
      const prevIdx = activePhaseIndex - 1;
      handleSelectPhase(RUNWAY_PHASES[prevIdx].id, prevIdx);
    }
  };

  const getTrackIcon = (trackIndex: number, color: string) => {
    switch (trackIndex % 4) {
      case 0:
        return <Cpu size={15} color={color} aria-hidden="true" />;
      case 1:
        return <Shield size={15} color={color} aria-hidden="true" />;
      case 2:
        return <Globe size={15} color={color} aria-hidden="true" />;
      default:
        return <Terminal size={15} color={color} aria-hidden="true" />;
    }
  };

  const renderLeftPageContent = (phase: RunwayPhase, interactive: boolean) => {
    const phaseIndex = RUNWAY_PHASES.findIndex((p) => p.id === phase.id);
    const canTurnBack = interactive && phaseIndex > 0;

    return (
      <>
        <div className="edu-dossier-head edu-dossier-head-ruled">
          <span className="edu-dossier-kicker">B.TECH ACADEMIC DOSSIER</span>
          <svg className="edu-ink-stamp-svg" viewBox="0 0 92 64" aria-hidden="true">
            <g transform="rotate(-11 46 32)">
              <circle cx="30" cy="32" r="22" fill="none" stroke="#3B5B9D" strokeWidth="1.6" strokeDasharray="3 2" />
              <circle cx="30" cy="32" r="17" fill="none" stroke="#3B5B9D" strokeWidth="1" />
              <text x="30" y="30" textAnchor="middle" fill="#3B5B9D" fontSize="6.5" fontWeight="800" letterSpacing="0.8">GRIET</text>
              <text x="30" y="39" textAnchor="middle" fill="#3B5B9D" fontSize="6" fontWeight="700">&lt;/&gt;</text>
              <ellipse cx="64" cy="32" rx="22" ry="13" fill="none" stroke="#3B5B9D" strokeWidth="1.5" />
              <text x="64" y="34" textAnchor="middle" fill="#3B5B9D" fontSize="6.5" fontWeight="800" letterSpacing="0.7">AI &amp; ML</text>
            </g>
          </svg>
        </div>

        {primaryEdu && (
          <div className="edu-id-row">
            <div className="edu-griet-id-holder" aria-hidden="true">
              <div className="edu-griet-lanyard-top">
                <span className="edu-griet-ribbon" />
                <span className="edu-badge-metal-clip" />
              </div>
              <div className="edu-griet-id-card">
                <div className="edu-griet-card-header">
                  <span className="edu-griet-crest">GRIET</span>
                  <div className="edu-griet-college-text">
                    <strong>Gokaraju Rangaraju</strong>
                    <span>Institute of Engineering and Technology</span>
                  </div>
                </div>

                <div className="edu-griet-photo-frame">
                  <svg viewBox="0 0 64 64" className="edu-griet-avatar-svg">
                    <rect width="64" height="64" fill="#CBD5E1" />
                    <circle cx="32" cy="24" r="11" fill="#1E293B" />
                    <path d="M12 64 C12 48, 21 41, 32 41 C43 41, 52 48, 52 64 Z" fill="#991B1B" />
                    <path d="M26 41 L32 47 L38 41" fill="#F8FAFC" />
                  </svg>
                </div>

                <div className="edu-griet-name">Kailasa Siddartha</div>
                <div className="edu-griet-roll">25241A66DG</div>
                <div className="edu-griet-branch">
                  B.Tech - <span>CSE(AIML)</span>D
                </div>
                <div className="edu-griet-valid">Valid upto: July, 2029</div>

                <div className="edu-griet-footer">
                  <span className="edu-badge-barcode" />
                  <span className="edu-griet-principal">Principal</span>
                </div>
              </div>
            </div>

            <div className="edu-id-meta">
              <h3 className="education-degree-title">{primaryEdu.degree}</h3>
              <div className="education-degree-inst">{primaryEdu.institution}</div>
              <div className="edu-id-meta-lines">
                <span>Program: <strong>2025–2029</strong></span>
                <span>Community: <strong>GDGoC GRIET</strong></span>
                <span>
                  Focus:{' '}
                  <strong style={{ color: phase.tabColor }}>
                    {phase.label} ({phase.window})
                  </strong>
                </span>
              </div>
            </div>
          </div>
        )}

        {primaryEdu && (
          <div className="edu-notebook-stamps-block">
            <div className="edu-sub-label">NOTEBOOK HIGHLIGHTS</div>
            <div className="education-highlights">
              {primaryEdu.highlights.map((hl) => (
                <div key={hl} className="education-highlight-item">
                  <CheckCircle
                    size={14}
                    aria-hidden="true"
                    style={{ color: phase.tabColor, flexShrink: 0, marginTop: '2px' }}
                  />
                  <span>{hl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="edu-notebook-semester-block">
          <div className="education-runway-head">
            <span>{phase.label} · {phase.window}</span>
            <span className="education-runway-status" style={{ color: phase.tabColor }}>
              {phase.status}
            </span>
          </div>

          <div className="education-runway-panel">
            <div className="education-runway-title">{phase.focusTitle}</div>
            <p className="education-runway-summary">{phase.focusSummary}</p>
            <div className="education-runway-pillars">
              {phase.pillars.map((pillar) => (
                <span key={pillar}>{pillar}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="education-velocity-strip">
          <div className="education-velocity-item">
            <strong>{PROJECTS_DATA.length}</strong>
            <span>Shipped Projects</span>
          </div>
          <div className="education-velocity-item">
            <strong>{awardCount}</strong>
            <span>Hackathon Honors</span>
          </div>
          <div className="education-velocity-item">
            <strong>GDGoC</strong>
            <span>Campus Chapter</span>
          </div>
        </div>

        {canTurnBack && (
          <button
            type="button"
            className="edu-page-curl-btn edu-page-curl-left"
            onClick={handleTurnPrev}
            aria-label="Turn back to previous semester page"
            title="Previous semester"
          />
        )}
      </>
    );
  };

  const renderRightPageContent = (phase: RunwayPhase, interactive: boolean) => {
    const phaseIndex = RUNWAY_PHASES.findIndex((p) => p.id === phase.id);
    const activeTrack =
      phase.tracks.find((t) => t.id === selectedTrackId) ?? phase.tracks[0];
    const trackProjects = PROJECTS_DATA.filter((p) =>
      activeTrack.projectIds.includes(p.id)
    );
    const canTurnForward = interactive && phaseIndex < RUNWAY_PHASES.length - 1;

    return (
      <>
        <div>
          <div className="edu-dossier-head edu-dossier-head-ruled" style={{ marginBottom: '12px' }}>
            <span className="edu-dossier-kicker">APPLIED TRACKS &amp; PROJECTS</span>
            <span className="edu-sub-label">{phase.label}</span>
          </div>

          <div className="edu-tracks-grid" role="group" aria-label="Applied learning tracks">
            {phase.tracks.map((track, trackIdx) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  aria-pressed={isSelected}
                  onClick={() => interactive && setSelectedTrackId(track.id)}
                  className={`edu-track-card ${isSelected ? 'is-selected' : ''}`}
                  style={{ '--track-accent': track.accent } as React.CSSProperties}
                >
                  <div className="edu-track-card-head">
                    <span className="edu-track-icon-box">
                      {getTrackIcon(trackIdx, track.accent)}
                    </span>
                    <span className="edu-track-card-title">{track.label}</span>
                  </div>
                  <ul className="edu-track-bullets">
                    {track.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>

        <div className="edu-mini-shelf-section">
          <div className="edu-sub-label" style={{ marginBottom: '6px' }}>
            TRACK SHELF · {activeTrack.label.toUpperCase()}
          </div>
          <div className="edu-mini-shelf-box">
            <div className="edu-mini-spines">
              {PROJECTS_DATA.map((proj, idx) => {
                const isTrackMatch = activeTrack.projectIds.includes(proj.id);
                return (
                  <button
                    key={proj.id}
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    onClick={() => interactive && onOpenProjects?.(proj.id)}
                    title={proj.title}
                    className={`edu-mini-spine ${isTrackMatch ? 'is-highlighted' : ''}`}
                    style={{
                      backgroundColor: MINI_SPINE_COLORS[proj.id] ?? '#27272A',
                    }}
                  >
                    <span>0{idx + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className="edu-mini-shelf-info">
              <p className="edu-mini-shelf-note">{activeTrack.note}</p>
              <div className="edu-mini-shelf-links">
                {trackProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    onClick={() => interactive && onOpenProjects?.(proj.id)}
                    className="edu-mini-project-link"
                  >
                    <span>{proj.title}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="edu-notebook-folio">
          <span>PROJECTS COMPLETED: {PROJECTS_DATA.length}</span>
          <span>0{phaseIndex + 1} / 0{RUNWAY_PHASES.length}</span>
        </div>

        {canTurnForward && (
          <button
            type="button"
            className="edu-page-curl-btn edu-page-curl-right"
            onClick={handleTurnNext}
            aria-label="Turn to next semester page"
            title="Next semester"
          />
        )}
      </>
    );
  };

  // Determine which phase is underneath on Left and Right during a 180° leaf turn
  const baseLeftPhase = turningState
    ? turningState.direction === 'forward'
      ? turningState.fromPhase
      : turningState.toPhase
    : activePhase;

  const baseRightPhase = turningState
    ? turningState.direction === 'forward'
      ? turningState.toPhase
      : turningState.fromPhase
    : activePhase;

  const leafFrontPhase = turningState
    ? turningState.direction === 'forward'
      ? turningState.fromPhase
      : turningState.toPhase
    : null;

  const leafBackPhase = turningState
    ? turningState.direction === 'forward'
      ? turningState.toPhase
      : turningState.fromPhase
    : null;

  return (
    <section id="education" className="portfolio-section section-atmo-yellow">
      <div className="section-container">
        <div className="section-inner edu-section-inner">
          <div className="section-pill">
            <span
              aria-hidden="true"
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-yellow)',
              }}
            />
            02 / Education &amp; Credentials
          </div>

          <h2 className="section-heading">
            Academic Foundation &amp; <span style={{ color: 'var(--color-yellow)' }}>Engineering Grounding</span>.
          </h2>

          <p className="section-lead">
            Formal undergraduate engineering studies alongside active technical community participation and self-driven system development.
          </p>

          {/* 3D Stitched Leather Ring-Binder Notebook */}
          <div className="edu-notebook-wrapper">
            <div className="edu-notebook-binder">
              {/* Left Divider Column (turned semester tabs) */}
              <div
                className="edu-notebook-tabs edu-notebook-tabs-left"
                role="tablist"
                aria-label="Turned semester dividers"
              >
                {RUNWAY_PHASES.map((phase, idx) => {
                  const isTurnedLeft = idx < activePhaseIndex;
                  if (!isTurnedLeft) {
                    return <span key={phase.id} className="edu-divider-slot-spacer" aria-hidden="true" />;
                  }
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      role="tab"
                      aria-selected={false}
                      onClick={() => handleSelectPhase(phase.id, idx)}
                      className="edu-divider-tab edu-divider-tab-left"
                      style={{ '--tab-color': phase.tabColor } as React.CSSProperties}
                    >
                      <span className="edu-divider-label">{phase.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="edu-notebook-page edu-notebook-page-left">
                {renderLeftPageContent(baseLeftPhase, !turningState)}
              </div>

              <div className="edu-notebook-spine" aria-hidden="true">
                {SPIRAL_LOOPS.map((loop) => (
                  <div key={loop} className="edu-spiral-loop">
                    <span className="edu-spiral-wire edu-spiral-wire-top" />
                    <span className="edu-spiral-wire edu-spiral-wire-bottom" />
                  </div>
                ))}
              </div>

              <aside
                className="edu-notebook-page edu-notebook-page-right"
                aria-label="Campus community and applied tracks"
              >
                {renderRightPageContent(baseRightPhase, !turningState)}
              </aside>

              {/* Real 2-Sided 180-Degree Turning Page Leaf */}
              {turningState && leafFrontPhase && leafBackPhase && (
                <div
                  key={turningState.key}
                  className={`edu-turning-leaf is-${turningState.direction}`}
                  aria-hidden="true"
                >
                  <div className="edu-turning-face edu-turning-front edu-notebook-page edu-notebook-page-right">
                    {renderRightPageContent(leafFrontPhase, false)}
                  </div>
                  <div className="edu-turning-face edu-turning-back edu-notebook-page edu-notebook-page-left">
                    {renderLeftPageContent(leafBackPhase, false)}
                  </div>
                </div>
              )}

              {/* Right Divider Column (active & upcoming semester tabs) */}
              <div
                className="edu-notebook-tabs edu-notebook-tabs-right"
                role="tablist"
                aria-label="Select B.Tech semester divider"
              >
                {RUNWAY_PHASES.map((phase, idx) => {
                  const isTurnedLeft = idx < activePhaseIndex;
                  if (isTurnedLeft) {
                    return <span key={phase.id} className="edu-divider-slot-spacer" aria-hidden="true" />;
                  }
                  const isSelected = phase.id === selectedPhaseId;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleSelectPhase(phase.id, idx)}
                      className={`edu-divider-tab edu-divider-tab-right ${isSelected ? 'is-active' : ''}`}
                      style={{ '--tab-color': phase.tabColor } as React.CSSProperties}
                    >
                      <span className="edu-divider-label">{phase.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
