import React, { useState } from 'react';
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
import { playTactileSound } from '../../utils/tactileSound';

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
  chapterCode: string;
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
    chapterCode: '01',
    label: 'SEM 1–2',
    window: '2025–26',
    status: 'Current Phase',
    tabColor: '#FF4D1A',
    focusTitle: 'Foundations + Early Shipped Prototypes',
    focusSummary:
      'Grounding in core programming and logic while building end-to-end hackathon applications in AI, real-time web systems, and browser 3D simulation.',
    pillars: ['Problem Solving & C/Python', 'Modern Web (React/TS)', 'GDGoC GRIET Participation'],
    tracks: [
      {
        id: 'y1-logic',
        label: 'C & Python Logic',
        accent: '#FF4D1A',
        note: 'First-year algorithmic foundations paired with rapid multimodal civic prototyping.',
        bullets: ['Problem Solving', 'Python Pipelines', 'CLI Prototyping'],
        projectIds: ['earth-lens'],
      },
      {
        id: 'y1-web',
        label: 'React & TypeScript',
        accent: '#141414',
        note: 'Building responsive React + TypeScript interfaces with real-time state and PWA support.',
        bullets: ['React + TS', 'Vite Tooling', 'PWA Workflows'],
        projectIds: ['ghost-queue', 'finteens'],
      },
      {
        id: 'y1-3d',
        label: 'WebGL2 & 3D',
        accent: '#C2410C',
        note: 'Exploring GPU-accelerated coastal particle simulation with plain Three.js.',
        bullets: ['Three.js Shaders', 'Particle Drift', 'GPU Buffers'],
        projectIds: ['aavarta'],
      },
      {
        id: 'y1-hackathons',
        label: 'GDGoC Hackathons',
        accent: '#B45309',
        note: 'Shipping functional prototypes under 24-hour sprint constraints with campus teams.',
        bullets: ['Rapid Sprints', 'TechSprint Top 10', 'Team Builds'],
        projectIds: ['earth-lens', 'healthgrid'],
      },
    ],
  },
  {
    id: 'sem-3-4',
    chapterCode: '02',
    label: 'SEM 3–4',
    window: '2026–27',
    status: 'Upcoming',
    tabColor: '#141414',
    focusTitle: 'Algorithms, Operating Systems & Data Pipelines',
    focusSummary:
      'Deepening theoretical grounding in data structures, OS internals, and database design alongside Linux tooling and synthetic data experimentation.',
    pillars: ['Data Structures & Algorithms', 'OS & Linux Internals', 'DBMS & Backend Patterns'],
    tracks: [
      {
        id: 'y2-dsa',
        label: 'DSA & Complexity',
        accent: '#141414',
        note: 'Applying graph structures, statistical validation, and optimization to clinical datasets.',
        bullets: ['Graphs & Trees', 'Dynamic Prog', 'Data Validation'],
        projectIds: ['healthgrid'],
      },
      {
        id: 'y2-linux',
        label: 'Linux & OS Internals',
        accent: '#FF4D1A',
        note: 'Studying host telemetry, kernel-level containment, and reversible firewall rules.',
        bullets: ['Kernel Telemetry', 'nftables / iptables', 'Process Audit'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y2-dbms',
        label: 'DBMS & Real-Time',
        accent: '#C2410C',
        note: 'Designing atomic Firestore transactions and multi-language real-time sync.',
        bullets: ['Firestore Sync', 'Atomic Writes', 'Data Modeling'],
        projectIds: ['ghost-queue'],
      },
      {
        id: 'y2-causal',
        label: 'Causal & Privacy ML',
        accent: '#B45309',
        note: 'Generating privacy-preserving synthetic cohorts with Structural Causal Models.',
        bullets: ['SCM Steering', 'Copula Baseline', 'MIA Testing'],
        projectIds: ['healthgrid'],
      },
    ],
  },
  {
    id: 'sem-5-6',
    chapterCode: '03',
    label: 'SEM 5–6',
    window: '2027–28',
    status: 'Planned',
    tabColor: '#C2410C',
    focusTitle: 'Applied AI Systems, Security & Distributed Tooling',
    focusSummary:
      'Connecting systems architecture with multimodal machine learning inference, privacy-aware workflows, and practical community mentorship.',
    pillars: ['Multimodal ML Engineering', 'Systems Security Practice', 'Technical Community Lead'],
    tracks: [
      {
        id: 'y3-multimodal',
        label: 'Multimodal AI',
        accent: '#FF4D1A',
        note: 'Deploying low-latency vision-language pipelines for real-time hazard classification.',
        bullets: ['Gemini Vision', 'Real-Time Triage', 'Edge Inference'],
        projectIds: ['earth-lens'],
      },
      {
        id: 'y3-soc',
        label: 'Host Defense & SOC',
        accent: '#141414',
        note: 'Building human-in-the-loop edge defense with tamper-evident SHA-256 audit ledgers.',
        bullets: ['BOLA/IDOR Trap', 'Human-in-Loop', 'SHA-256 Ledger'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y3-gpu',
        label: 'GPU Observability',
        accent: '#C2410C',
        note: 'Scaling real-time 262,144-particle coastal drift telemetry across 6 analytical views.',
        bullets: ['262K Particles', 'Multi-Pass HDR', 'Dispatch Views'],
        projectIds: ['aavarta'],
      },
      {
        id: 'y3-community',
        label: 'Community & Mentorship',
        accent: '#B45309',
        note: 'Leading technical workshops and mentoring student builders across campus tracks.',
        bullets: ['GDGoC Organizing', 'Workshop Ops', 'Peer Reviews'],
        projectIds: ['finteens'],
      },
    ],
  },
  {
    id: 'sem-7-8',
    chapterCode: '04',
    label: 'SEM 7–8',
    window: '2028–29',
    status: 'Capstone',
    tabColor: '#B45309',
    focusTitle: 'Research Capstone & Production Systems Engineering',
    focusSummary:
      'Completing the B.Tech thesis and graduating with a verified body of real-world engineering builds and collaborative open systems.',
    pillars: ['B.Tech Engineering Capstone', 'Systems Architecture', 'Graduation · 2029'],
    tracks: [
      {
        id: 'y4-capstone',
        label: 'AI Systems Capstone',
        accent: '#FF4D1A',
        note: 'Synthesizing empirical ML evaluation and production web interfaces for thesis work.',
        bullets: ['End-to-End ML', 'Empirical Eval', 'Production APIs'],
        projectIds: ['healthgrid', 'earth-lens'],
      },
      {
        id: 'y4-edge',
        label: 'Resilient Edge Infra',
        accent: '#141414',
        note: 'Hardening autonomous Raspberry Pi and Linux edge deployments with TTL auto-rollback.',
        bullets: ['Auto-Rollback', 'Zero-Trust Edge', 'Raspberry Pi'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y4-apps',
        label: 'Interactive Web Apps',
        accent: '#C2410C',
        note: 'Shipping accessible, localized, offline-capable web products for real-world users.',
        bullets: ['Accessible UI', 'Multi-Language', 'Offline-First'],
        projectIds: ['ghost-queue', 'finteens'],
      },
      {
        id: 'y4-research',
        label: 'Research & Open Source',
        accent: '#B45309',
        note: 'Documenting systems architecture, simulation tooling, and open engineering artifacts.',
        bullets: ['Technical Writing', 'Architecture', '2029 Graduation'],
        projectIds: ['aavarta'],
      },
    ],
  },
];

export const EducationSection: React.FC<EducationSectionProps> = ({
  onOpenProjects,
}) => {
  const [spread, setSpread] = useState<number>(0);
  const [selectedTracks, setSelectedTracks] = useState<Record<string, string>>({
    'sem-1-2': RUNWAY_PHASES[0].tracks[0].id,
    'sem-3-4': RUNWAY_PHASES[1].tracks[0].id,
    'sem-5-6': RUNWAY_PHASES[2].tracks[0].id,
    'sem-7-8': RUNWAY_PHASES[3].tracks[0].id,
  });

  const primaryEdu = EDUCATION_DATA[0];
  const awardCount = ACHIEVEMENTS_DATA.filter((a) => a.category === 'Competition Award').length;
  const maxSpread = RUNWAY_PHASES.length - 1;

  const turnForward = () => {
    setSpread((prev) => {
      if (prev < maxSpread) {
        playTactileSound('page');
        return prev + 1;
      }
      return prev;
    });
  };

  const turnBackward = () => {
    setSpread((prev) => {
      if (prev > 0) {
        playTactileSound('page');
        return prev - 1;
      }
      return prev;
    });
  };

  const getTrackIcon = (trackIndex: number, color: string) => {
    switch (trackIndex % 4) {
      case 0:
        return <Cpu size={14} color={color} aria-hidden="true" />;
      case 1:
        return <Shield size={14} color={color} aria-hidden="true" />;
      case 2:
        return <Globe size={14} color={color} aria-hidden="true" />;
      default:
        return <Terminal size={14} color={color} aria-hidden="true" />;
    }
  };

  const renderLeftChapterPage = (phase: RunwayPhase) => (
    <div className="edu-book-page-inner edu-book-left-inner">
      <div className="edu-chapter-stamp" style={{ borderColor: phase.tabColor }}>
        <span className="edu-chapter-num">{phase.chapterCode}</span>
        <span className="edu-chapter-sub">{phase.label}</span>
      </div>

      <div className="edu-chapter-body">
        <span className="edu-chapter-window" style={{ color: phase.tabColor }}>
          {phase.window} · {phase.status.toUpperCase()}
        </span>
        <h3 className="edu-chapter-title">{phase.focusTitle}</h3>
        <p className="edu-chapter-summary">{phase.focusSummary}</p>

        <div className="edu-chapter-ruled-lines">
          {phase.pillars.map((pillar) => (
            <div key={pillar} className="edu-chapter-line-item">
              <CheckCircle size={13} color={phase.tabColor} aria-hidden="true" />
              <span>{pillar}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="edu-book-folio">
        <span>GRIET · B.TECH CSE (AI &amp; ML)</span>
        <span>{phase.chapterCode}</span>
      </div>
    </div>
  );

  const renderRightTracksPage = (phase: RunwayPhase) => {
    const activeTrackId = selectedTracks[phase.id] ?? phase.tracks[0].id;
    const activeTrack =
      phase.tracks.find((t) => t.id === activeTrackId) ?? phase.tracks[0];
    const trackProjects = PROJECTS_DATA.filter((p) =>
      activeTrack.projectIds.includes(p.id)
    );

    return (
      <div className="edu-book-page-inner edu-book-right-inner">
        <div className="edu-right-head">
          <span className="edu-right-kicker">APPLIED TRACKS · {phase.label}</span>
          <span className="edu-right-hint">
            {spread < maxSpread ? 'Click page to turn →' : 'Final Chapter'}
          </span>
        </div>

        <div
          className="edu-tracks-grid"
          role="group"
          aria-label={`Applied tracks for ${phase.label}`}
          onClick={(e) => e.stopPropagation()}
        >
          {phase.tracks.map((track, trackIdx) => {
            const isSelected = track.id === activeTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedTracks((prev) => ({ ...prev, [phase.id]: track.id }))
                }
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

        <div
          className="edu-track-spotlight"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="edu-mini-shelf-note">{activeTrack.note}</p>
          <div className="edu-mini-shelf-links">
            {trackProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => onOpenProjects?.(proj.id)}
                className="edu-mini-project-link"
              >
                <span>{proj.title}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="edu-book-folio">
          <span>PROJECTS: {PROJECTS_DATA.length} · HONORS: {awardCount}</span>
          <span>0{RUNWAY_PHASES.findIndex((p) => p.id === phase.id) + 1}</span>
        </div>
      </div>
    );
  };

  const renderDossierLeftPage = () => (
    <div className="edu-book-page-inner edu-book-cover-spread">
      <div className="edu-dossier-head edu-dossier-head-ruled">
        <span className="edu-dossier-kicker">B.TECH ACADEMIC DOSSIER</span>
        <span className="edu-dossier-period">{primaryEdu?.period}</span>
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
              <span>Community: <strong>GDGoC GRIET</strong></span>
              <span>Location: <strong>Hyderabad, India</strong></span>
            </div>
          </div>
        </div>
      )}

      <div className="edu-cover-plate">
        <div className="edu-cover-plate-title">{RUNWAY_PHASES[0].focusTitle}</div>
        <p className="edu-cover-plate-copy">{RUNWAY_PHASES[0].focusSummary}</p>
      </div>

      <div className="edu-book-folio">
        <span>ACADEMIC EDITION · 2025–2029</span>
        <span>01</span>
      </div>
    </div>
  );

  const activePhase = RUNWAY_PHASES[spread] ?? RUNWAY_PHASES[0];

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
                backgroundColor: '#FF4D1A',
              }}
            />
            02 / Education &amp; Credentials
          </div>

          <h2 className="section-heading">
            Academic Foundation &amp; <span style={{ color: '#FF4D1A' }}>Engineering Grounding</span>.
          </h2>

          <p className="section-lead">
            Formal undergraduate engineering studies alongside active technical community participation and self-driven system development.
          </p>

          {/* Open 3D Hardcover Book Inside Section Card */}
        <div className="edu-hardcover-stage">
          <div className="edu-hardcover-book">
            {/* Hardcover Boards + Stacked Paper Edges + Red Ribbon Bookmark */}
            <div className="edu-book-boards" aria-hidden="true" />
            <div className="edu-book-ribbon" aria-hidden="true" />

            {/* Base Left Page (Spread 0: Academic Dossier & GRIET ID Card) */}
            <div
              className="edu-book-base-left"
              onClick={spread > 0 ? turnBackward : undefined}
            >
              {renderDossierLeftPage()}
            </div>

            {/* Base Right Page (Spread 3: Final Chapter Right Page) */}
            <div
              className="edu-book-base-right"
              onClick={spread < maxSpread ? turnForward : undefined}
            >
              {renderRightTracksPage(RUNWAY_PHASES[maxSpread])}
            </div>

            {/* 3D Turning Leaves (Leaves 0, 1, 2) */}
            {RUNWAY_PHASES.slice(0, maxSpread).map((phase, idx) => {
              const isTurned = spread > idx;
              const nextPhase = RUNWAY_PHASES[idx + 1];
              // Proper stacking order so turning leaves pass naturally over/under each other
              const zIndex = isTurned ? idx + 2 : maxSpread - idx + 2;

              return (
                <div
                  key={phase.id}
                  className={`edu-story-leaf ${isTurned ? 'is-turned' : ''}`}
                  style={{ zIndex }}
                >
                  {/* Front of leaf -> Right Page of spread `idx` */}
                  <div
                    className="edu-story-face edu-story-front"
                    onClick={turnForward}
                  >
                    {renderRightTracksPage(phase)}
                  </div>

                  {/* Back of leaf -> Left Page of spread `idx + 1` */}
                  <div
                    className="edu-story-face edu-story-back"
                    onClick={turnBackward}
                  >
                    {renderLeftChapterPage(nextPhase)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Pocket Hardcover Book (<= 860px): compact, single-viewport chapter spread */}
          <div className="edu-mobile-book-shell" aria-label={`Education chapter ${spread + 1} of ${RUNWAY_PHASES.length}`}>
            <div className="edu-mobile-book-spine-bar">
              <span className="edu-mobile-book-ribbon" aria-hidden="true" />
              <div className="edu-mobile-chapter-tabs" role="tablist" aria-label="Select semester chapter">
                {RUNWAY_PHASES.map((phase, idx) => (
                  <button
                    key={phase.id}
                    type="button"
                    role="tab"
                    aria-selected={spread === idx}
                    className={`edu-mobile-chapter-tab ${spread === idx ? 'is-active' : ''}`}
                    style={{ '--tab-accent': phase.tabColor } as React.CSSProperties}
                    onClick={() => setSpread(idx)}
                  >
                    {phase.label}
                  </button>
                ))}
              </div>
            </div>

            <div key={activePhase.id} className="edu-mobile-book-spread">
              <div className="edu-mobile-book-page edu-mobile-book-page-top">
                {spread === 0 && primaryEdu ? (
                  <div className="edu-mobile-dossier">
                    <div className="edu-mobile-dossier-top">
                      <span className="edu-mobile-crest-pill">GRIET · {primaryEdu.period}</span>
                      <span className="edu-mobile-roll-code">25241A66DG</span>
                    </div>
                    <h3 className="edu-mobile-degree">{primaryEdu.degree}</h3>
                    <p className="edu-mobile-inst">
                      {primaryEdu.institution} · <strong>GDGoC GRIET</strong>
                    </p>
                    <p className="edu-mobile-summary">{activePhase.focusSummary}</p>
                  </div>
                ) : (
                  <div className="edu-mobile-chapter-header">
                    <div className="edu-mobile-dossier-top">
                      <span
                        className="edu-mobile-crest-pill"
                        style={{ backgroundColor: activePhase.tabColor, color: '#fffdf9' }}
                      >
                        CH {activePhase.chapterCode} · {activePhase.window}
                      </span>
                      <span className="edu-mobile-roll-code">{activePhase.status}</span>
                    </div>
                    <h3 className="edu-mobile-degree">{activePhase.focusTitle}</h3>
                    <p className="edu-mobile-summary">{activePhase.focusSummary}</p>
                    <div className="edu-mobile-pillar-chips">
                      {activePhase.pillars.map((pillar) => (
                        <span key={pillar} className="edu-mobile-pillar-chip">
                          <CheckCircle size={12} color={activePhase.tabColor} aria-hidden="true" />
                          <span>{pillar}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="edu-mobile-book-crease" aria-hidden="true" />

              <div className="edu-mobile-book-page edu-mobile-book-page-bottom">
                {(() => {
                  const activeTrackId =
                    selectedTracks[activePhase.id] ?? activePhase.tracks[0].id;
                  const activeTrack =
                    activePhase.tracks.find((t) => t.id === activeTrackId) ??
                    activePhase.tracks[0];
                  const trackProjects = PROJECTS_DATA.filter((p) =>
                    activeTrack.projectIds.includes(p.id)
                  );

                  return (
                    <div className="edu-mobile-tracks-wrap">
                      <div className="edu-mobile-tracks-kicker">
                        APPLIED TRACKS · TAP TO INSPECT
                      </div>

                      <div
                        className="edu-mobile-tracks-grid"
                        role="group"
                        aria-label={`Applied tracks for ${activePhase.label}`}
                      >
                        {activePhase.tracks.map((track, trackIdx) => {
                          const isSelected = track.id === activeTrack.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                setSelectedTracks((prev) => ({
                                  ...prev,
                                  [activePhase.id]: track.id,
                                }))
                              }
                              className={`edu-mobile-track-pill ${isSelected ? 'is-selected' : ''}`}
                              style={{ '--track-accent': track.accent } as React.CSSProperties}
                            >
                              <span className="edu-track-icon-box">
                                {getTrackIcon(trackIdx, track.accent)}
                              </span>
                              <span className="edu-mobile-track-label">{track.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="edu-mobile-spotlight">
                        <p className="edu-mobile-spotlight-note">{activeTrack.note}</p>
                        <div className="edu-mobile-spotlight-bullets">
                          {activeTrack.bullets.map((b) => (
                            <span key={b} className="edu-mobile-bullet-chip">
                              {b}
                            </span>
                          ))}
                        </div>
                        <div className="edu-mini-shelf-links">
                          {trackProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => onOpenProjects?.(proj.id)}
                              className="edu-mini-project-link"
                            >
                              <span>{proj.title}</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>

          {/* Minimal Dots + Monospace Counter + Mobile Prev/Next Below Book */}
          <div className="edu-story-pagination">
            <button
              type="button"
              className="edu-mobile-turn-btn"
              onClick={turnBackward}
              disabled={spread === 0}
              aria-label="Previous chapter"
            >
              ← Prev
            </button>
            <div className="project-book-dots" role="tablist" aria-label="Education book chapters">
              {RUNWAY_PHASES.map((phase, idx) => (
                <button
                  key={phase.id}
                  type="button"
                  role="tab"
                  aria-selected={spread === idx}
                  aria-label={`${phase.label} (${phase.window})`}
                  className={`edu-story-dot ${spread === idx ? 'is-active' : ''}`}
                  onClick={() => setSpread(idx)}
                />
              ))}
            </div>
            <span className="edu-story-counter">
              0{spread + 1} / 0{RUNWAY_PHASES.length}
            </span>
            <button
              type="button"
              className="edu-mobile-turn-btn"
              onClick={turnForward}
              disabled={spread === maxSpread}
              aria-label="Next chapter"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
