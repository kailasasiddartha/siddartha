import React, { useRef, useState } from 'react';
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
import { EducationPlaceSketch } from '../education/EducationPlaceSketch';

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
  storyHighlights?: Array<{ heading: string; detail: string }>;
}

const RUNWAY_PHASES: RunwayPhase[] = [
  {
    id: 'school-1-10',
    chapterCode: '01',
    label: 'SCHOOL',
    window: 'CLASSES 1–10',
    status: 'Completed',
    tabColor: '#B45309',
    focusTitle: 'Geetha High School',
    focusSummary:
      'Completed ten years of primary and secondary schooling from Class 1 through Class 10 at Geetha High School—building core habits in mathematics, science, and first-principles curiosity.',
    pillars: ['Geetha High School (Classes 1–10)', 'Mathematics & Science Base', 'Early Logic & Curiosity'],
    tracks: [],
    storyHighlights: [
      {
        heading: '10-Year Core Foundation',
        detail: 'Completed Classes 1 through 10 with consistent grounding across core school academics.',
      },
      {
        heading: 'Mathematics & Logical Habits',
        detail: 'Built early comfort with arithmetic, geometry, and structured step-by-step problem solving.',
      },
      {
        heading: 'Science & First-Principles Curiosity',
        detail: 'Sparked curiosity in how physical systems and computers work under the hood.',
      },
    ],
  },
  {
    id: 'inter-11-12',
    chapterCode: '02',
    label: 'INTER',
    window: 'CLASSES 11–12',
    status: 'Completed',
    tabColor: '#C2410C',
    focusTitle: 'Vertex Junior College',
    focusSummary:
      'Completed Intermediate education (Classes 11 & 12) at Vertex Junior College—sharpening quantitative reasoning, calculus, physics, and disciplined analytical problem solving ahead of engineering.',
    pillars: ['Vertex Junior College (Classes 11–12)', 'Quantitative & Analytical Rigor', 'Pre-Engineering Bridge'],
    tracks: [],
    storyHighlights: [
      {
        heading: 'Intermediate (11th & 12th)',
        detail: 'Two years of focused senior secondary study preparing for Computer Science & AI engineering.',
      },
      {
        heading: 'Mathematics & Physics Depth',
        detail: 'Strengthened calculus, matrices, probability, and mechanics fundamentals.',
      },
      {
        heading: 'Structured Problem Solving',
        detail: 'Trained in breaking multi-step quantitative problems down cleanly under pressure.',
      },
    ],
  },
  {
    id: 'btech-now',
    chapterCode: '03',
    label: 'B.TECH',
    window: '2025–2029',
    status: 'Current Phase',
    tabColor: '#FF4D1A',
    focusTitle: 'Foundations + Early Shipped Prototypes',
    focusSummary:
      'Pursuing B.Tech CSE (AI & ML) at GRIET while shipping end-to-end hackathon builds across multimodal AI, real-time web systems, WebGL2 simulations, and Linux defense.',
    pillars: ['GRIET · B.Tech CSE (AI & ML)', 'GDGoC GRIET Community', 'Shipped Hackathon Builds'],
    tracks: [
      {
        id: 'y1-logic',
        label: 'C & Python Logic',
        accent: '#FF4D1A',
        note: 'Algorithmic foundations paired with rapid multimodal civic prototyping.',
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
        bullets: ['Bit N Build Winner', 'TechSprint Top 10', 'Team Builds'],
        projectIds: ['earth-lens', 'healthgrid'],
      },
    ],
  },
  {
    id: 'runway-2026-29',
    chapterCode: '04',
    label: '2026–29',
    window: '2026–2029',
    status: 'Runway',
    tabColor: '#141414',
    focusTitle: 'Systems, Applied AI & Capstone Runway',
    focusSummary:
      'Deepening core systems mastery across OS & Linux internals, causal and multimodal ML, GPU observability, and completing the B.Tech engineering capstone by 2029.',
    pillars: ['OS, Linux & Distributed Systems', 'Causal & Multimodal AI', 'B.Tech Capstone · 2029'],
    tracks: [
      {
        id: 'y4-capstone',
        label: 'AI Systems Capstone',
        accent: '#FF4D1A',
        note: 'Synthesizing empirical ML evaluation, synthetic clinical data, and production web interfaces.',
        bullets: ['End-to-End ML', 'Empirical Eval', 'Production APIs'],
        projectIds: ['healthgrid', 'earth-lens'],
      },
      {
        id: 'y4-edge',
        label: 'Linux & Edge Defense',
        accent: '#141414',
        note: 'Hardening autonomous Raspberry Pi and Linux edge deployments with TTL auto-rollback.',
        bullets: ['Kernel Telemetry', 'Auto-Rollback', 'SHA-256 Ledger'],
        projectIds: ['kavacha'],
      },
      {
        id: 'y4-gpu',
        label: 'GPU Observability',
        accent: '#C2410C',
        note: 'Scaling real-time 262,144-particle coastal drift telemetry across analytical views.',
        bullets: ['262K Particles', 'Multi-Pass HDR', 'WebGL2 Shaders'],
        projectIds: ['aavarta'],
      },
      {
        id: 'y4-apps',
        label: 'Open Source & Web',
        accent: '#B45309',
        note: 'Shipping accessible, localized, offline-capable web products and open engineering artifacts.',
        bullets: ['Accessible UI', 'Offline-First', '2029 Graduation'],
        projectIds: ['ghost-queue', 'finteens'],
      },
    ],
  },
];

export const EducationSection: React.FC<EducationSectionProps> = ({
  onOpenProjects,
}) => {
  // Open directly on Chapter 03 (Current B.Tech at GRIET) so visitors see current degree first
  // and can flip back to Geetha High School (01) & Vertex Junior College (02) or forward to 2026-29 (04).
  const [spread, setSpread] = useState<number>(2);
  const [turnDir, setTurnDir] = useState<'next' | 'prev'>('next');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [selectedTracks, setSelectedTracks] = useState<Record<string, string>>({
    'btech-now': RUNWAY_PHASES[2].tracks[0].id,
    'runway-2026-29': RUNWAY_PHASES[3].tracks[0].id,
  });

  const primaryEdu = EDUCATION_DATA[0];
  const awardCount = ACHIEVEMENTS_DATA.filter((a) => a.category === 'Competition Award').length;
  const maxSpread = RUNWAY_PHASES.length - 1;

  const goToSpread = (target: number) => {
    const clamped = Math.max(0, Math.min(maxSpread, target));
    if (clamped === spread) return;
    setTurnDir(clamped > spread ? 'next' : 'prev');
    playTactileSound('page');
    setSpread(clamped);
  };

  const turnForward = () => {
    if (spread < maxSpread) {
      goToSpread(spread + 1);
    }
  };

  const turnBackward = () => {
    if (spread > 0) {
      goToSpread(spread - 1);
    }
  };

  const handleMobileTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleMobileTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        turnForward();
      } else {
        turnBackward();
      }
    }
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
    <div className="edu-book-page-inner edu-book-left-inner edu-book-sketch-spread">
      <div className="edu-chapter-stamp" style={{ borderColor: phase.tabColor }}>
        <span className="edu-chapter-num">{phase.chapterCode}</span>
        <span className="edu-chapter-sub">{phase.label}</span>
      </div>

      <div className="edu-sketch-hero-wrap">
        <EducationPlaceSketch
          phaseId={phase.id}
          activeTrackId={selectedTracks[phase.id]}
        />
        <div className="edu-sketch-meta-block">
          <span className="edu-chapter-window" style={{ color: phase.tabColor }}>
            {phase.window} · {phase.status.toUpperCase()}
          </span>
          <h3 className="edu-sketch-place-title">{phase.focusTitle}</h3>
        </div>
      </div>

      <div className="edu-book-folio">
        <span>
          {phase.id === 'school-1-10'
            ? 'GEETHA HIGH SCHOOL · CLASSES 1–10'
            : phase.id === 'inter-11-12'
              ? 'VERTEX JUNIOR COLLEGE · CLASSES 11–12'
              : 'GRIET · B.TECH CSE (AI & ML)'}
        </span>
        <span>{phase.chapterCode}</span>
      </div>
    </div>
  );

  const renderRightTracksPage = (phase: RunwayPhase) => {
    if (phase.tracks.length === 0) {
      return (
        <div className="edu-book-page-inner edu-book-right-inner">
          <div className="edu-right-head">
            <span className="edu-right-kicker">
              {phase.label} · ACADEMIC RECORD
            </span>
            <span className="edu-right-hint">
              {spread < maxSpread ? 'Click page to turn →' : 'Final Chapter'}
            </span>
          </div>

          <div className="edu-story-editorial-body">
            <p className="edu-story-editorial-lead">{phase.focusSummary}</p>

            <div className="edu-story-highlights-list">
              {(phase.storyHighlights ?? []).map((item, idx) => (
                <div key={item.heading} className="edu-story-highlight-row">
                  <span className="edu-story-highlight-num" style={{ color: phase.tabColor }}>
                    0{idx + 1}
                  </span>
                  <div className="edu-story-highlight-copy">
                    <strong>{item.heading}</strong>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="edu-book-folio">
            <span>{phase.window}</span>
            <span>0{RUNWAY_PHASES.findIndex((p) => p.id === phase.id) + 1}</span>
          </div>
        </div>
      );
    }

    const activeTrackId = selectedTracks[phase.id] ?? phase.tracks[0].id;
    const activeTrack =
      phase.tracks.find((t) => t.id === activeTrackId) ?? phase.tracks[0];
    const trackProjects = PROJECTS_DATA.filter((p) =>
      activeTrack.projectIds.includes(p.id)
    );
    const showChapterInfoOnRight = phase.id !== 'btech-now';

    return (
      <div className="edu-book-page-inner edu-book-right-inner">
        <div className="edu-right-head">
          <span className="edu-right-kicker">
            {showChapterInfoOnRight ? `${phase.label} · OVERVIEW & TRACKS` : `APPLIED TRACKS · ${phase.label}`}
          </span>
          <span className="edu-right-hint">
            {spread < maxSpread ? 'Click page to turn →' : 'Final Chapter'}
          </span>
        </div>

        {showChapterInfoOnRight && (
          <div className="edu-right-chapter-brief" onClick={(e) => e.stopPropagation()}>
            <p className="edu-right-brief-summary">{phase.focusSummary}</p>
            <div className="edu-right-brief-pillars">
              {phase.pillars.map((pillar) => (
                <span key={pillar} className="edu-right-brief-chip">
                  <CheckCircle size={11} color={phase.tabColor} aria-hidden="true" />
                  <span>{pillar}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div
          className={`edu-tracks-grid ${showChapterInfoOnRight ? 'is-compact-right' : ''}`}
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
                {!showChapterInfoOnRight && (
                  <ul className="edu-track-bullets">
                    {track.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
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
        <div className="edu-cover-plate-title">{RUNWAY_PHASES[2].focusTitle}</div>
        <p className="edu-cover-plate-copy">{RUNWAY_PHASES[2].focusSummary}</p>
      </div>

      <div className="edu-book-folio">
        <span>ACADEMIC EDITION · 2025–2029</span>
        <span>03</span>
      </div>
    </div>
  );

  const renderLeftPageForPhase = (phase: RunwayPhase) =>
    phase.id === 'btech-now' ? renderDossierLeftPage() : renderLeftChapterPage(phase);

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

            {/* Base Left Page (Spread 0: Geetha High School) */}
            <div
              className="edu-book-base-left"
              onClick={spread > 0 ? turnBackward : undefined}
            >
              {renderLeftPageForPhase(RUNWAY_PHASES[0])}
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
                    {renderLeftPageForPhase(nextPhase)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Tactile Field-Book (<= 860px): index divider tabs, stitched spine, paper stack & tappable page-curl */}
          <div
            className="edu-mobile-book-shell"
            aria-label={`Education chapter ${spread + 1} of ${RUNWAY_PHASES.length}`}
            onTouchStart={handleMobileTouchStart}
            onTouchEnd={handleMobileTouchEnd}
          >
            {/* Physical Colored Index Divider Tabs Rising Above the Book */}
            <div className="edu-mobile-chapter-tabs" role="tablist" aria-label="Select academic chapter">
              {RUNWAY_PHASES.map((phase, idx) => (
                <button
                  key={phase.id}
                  type="button"
                  role="tab"
                  aria-selected={spread === idx}
                  className={`edu-mobile-chapter-tab ${spread === idx ? 'is-active' : ''}`}
                  style={{ '--tab-accent': phase.tabColor } as React.CSSProperties}
                  onClick={() => goToSpread(idx)}
                >
                  <span className="edu-mobile-tab-num">{phase.chapterCode}</span>
                  <span>{phase.label}</span>
                </button>
              ))}
            </div>

            <div className="edu-mobile-hardcover-frame">
              {/* Left Stitched Linen Book Spine */}
              <div className="edu-mobile-left-spine" aria-hidden="true">
                <span className="edu-mobile-spine-stitch" />
                <span className="edu-mobile-spine-ribbon" />
              </div>

              <div
                key={`${activePhase.id}-${turnDir}`}
                className={`edu-mobile-book-spread is-turn-${turnDir}`}
              >
                <div className="edu-mobile-book-page edu-mobile-book-page-top">
                  {activePhase.id === 'btech-now' && primaryEdu ? (
                    <div className="edu-mobile-dossier">
                      <div className="edu-mobile-hand-kicker">
                        chapter 03 &middot; current degree
                      </div>
                      <div className="edu-mobile-id-strip" aria-label="GRIET Student ID card summary">
                        <div className="edu-mobile-id-avatar" aria-hidden="true">
                          <svg viewBox="0 0 64 64" className="edu-griet-avatar-svg">
                            <rect width="64" height="64" fill="#CBD5E1" />
                            <circle cx="32" cy="24" r="11" fill="#1E293B" />
                            <path d="M12 64 C12 48, 21 41, 32 41 C43 41, 52 48, 52 64 Z" fill="#991B1B" />
                            <path d="M26 41 L32 47 L38 41" fill="#F8FAFC" />
                          </svg>
                        </div>
                        <div className="edu-mobile-id-copy">
                          <div className="edu-mobile-id-head">
                            <span className="edu-mobile-crest-pill">GRIET</span>
                            <span className="edu-mobile-roll-code">25241A66DG</span>
                          </div>
                          <strong className="edu-mobile-id-name">Kailasa Siddartha</strong>
                          <span className="edu-mobile-id-branch">
                            B.Tech CSE (AI &amp; ML) &middot; 2025–2029
                          </span>
                        </div>
                      </div>
                      <p className="edu-mobile-inst">
                        {primaryEdu.institution} &middot; <strong>GDGoC GRIET</strong>
                      </p>
                      <p className="edu-mobile-summary">{activePhase.focusSummary}</p>
                    </div>
                  ) : (
                    <div className="edu-mobile-chapter-header">
                      <div className="edu-mobile-dossier-top">
                        <span className="edu-mobile-hand-kicker">
                          chapter {activePhase.chapterCode} &middot; {activePhase.status.toLowerCase()}
                        </span>
                        <span
                          className="edu-mobile-crest-pill"
                          style={{ backgroundColor: activePhase.tabColor, color: '#fffdf9' }}
                        >
                          {activePhase.window}
                        </span>
                      </div>
                      <EducationPlaceSketch
                        phaseId={activePhase.id}
                        activeTrackId={selectedTracks[activePhase.id]}
                      />
                      <h3 className="edu-mobile-degree">{activePhase.focusTitle}</h3>
                      <p className="edu-mobile-summary">{activePhase.focusSummary}</p>
                    </div>
                  )}
                </div>

                <div className="edu-mobile-book-crease" aria-hidden="true" />

                <div className="edu-mobile-book-page edu-mobile-book-page-bottom">
                  {activePhase.tracks.length === 0 ? (
                    <div className="edu-story-highlights-list">
                      {(activePhase.storyHighlights ?? []).map((item, idx) => (
                        <div key={item.heading} className="edu-story-highlight-row">
                          <span
                            className="edu-story-highlight-num"
                            style={{ color: activePhase.tabColor }}
                          >
                            0{idx + 1}
                          </span>
                          <div className="edu-story-highlight-copy">
                            <strong>{item.heading}</strong>
                            <p>{item.detail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    (() => {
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
                            APPLIED TRACKS &middot; TAP TO INSPECT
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
                    })()
                  )}
                </div>

                <div className="edu-mobile-book-footer-bar">
                  <span>SWIPE PAGE OR TAP CORNER</span>
                  <span>0{spread + 1} / 0{RUNWAY_PHASES.length}</span>
                </div>

                {/* Tactile Tappable Dog-Ear Page-Curl Corner */}
                {spread < maxSpread && (
                  <button
                    type="button"
                    className="edu-mobile-dog-ear"
                    onClick={turnForward}
                    aria-label="Turn to next chapter"
                  />
                )}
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
                  onClick={() => goToSpread(idx)}
                />
              ))}
            </div>
            <span className="edu-story-counter">
              0{spread + 1} / 0{RUNWAY_PHASES.length} · {activePhase.label}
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
