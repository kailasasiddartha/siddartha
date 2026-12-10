import React, { useState } from 'react';
import {
  ACHIEVEMENTS_DATA,
  CERTIFICATES_DATA,
  EDUCATION_DATA,
  PROJECTS_DATA,
} from '../../config/portfolioData';
import {
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle,
  Compass,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';

interface EducationSectionProps {
  onOpenProjects?: (projectId?: string) => void;
  onOpenCertificates?: () => void;
}

interface RunwayPhase {
  id: string;
  label: string;
  window: string;
  status: string;
  focusTitle: string;
  focusSummary: string;
  pillars: string[];
}

const RUNWAY_PHASES: RunwayPhase[] = [
  {
    id: 'sem-1-2',
    label: 'Sem 1–2',
    window: '2025 – 2026',
    status: 'Current Phase',
    focusTitle: 'Foundations + Early Shipped Prototypes',
    focusSummary:
      'Grounding in core programming and logic while building end-to-end hackathon applications in AI, real-time web systems, and browser 3D simulation.',
    pillars: ['Problem Solving & C/Python', 'Modern Web (React/TS)', 'GDGoC GRIET Participation'],
  },
  {
    id: 'sem-3-4',
    label: 'Sem 3–4',
    window: '2026 – 2027',
    status: 'Upcoming',
    focusTitle: 'Algorithms, Operating Systems & Data Pipelines',
    focusSummary:
      'Deepening theoretical grounding in data structures, OS internals, and database design alongside Linux tooling and synthetic data experimentation.',
    pillars: ['Data Structures & Algorithms', 'OS & Linux Internals', 'DBMS & Backend Patterns'],
  },
  {
    id: 'sem-5-6',
    label: 'Sem 5–6',
    window: '2027 – 2028',
    status: 'Planned',
    focusTitle: 'Applied AI Systems, Security & Distributed Tooling',
    focusSummary:
      'Connecting systems architecture with multimodal machine learning inference, privacy-aware workflows, and practical community mentorship.',
    pillars: ['Multimodal ML Engineering', 'Systems Security Practice', 'Technical Community Lead'],
  },
  {
    id: 'sem-7-8',
    label: 'Sem 7–8',
    window: '2028 – 2029',
    status: 'Capstone',
    focusTitle: 'Research Capstone & Production Systems Engineering',
    focusSummary:
      'Completing the B.Tech thesis and graduating with a verified body of real-world engineering builds and collaborative open systems.',
    pillars: ['B.Tech Engineering Capstone', 'Systems Architecture', 'Graduation · 2029'],
  },
];

interface AppliedTrack {
  id: string;
  label: string;
  note: string;
  projectIds: string[];
}

const APPLIED_TRACKS: AppliedTrack[] = [
  {
    id: 'vision-ai',
    label: 'AI & Perception',
    note: 'Applying ML pipelines to municipal civic monitoring and privacy-preserving synthetic patient data.',
    projectIds: ['earth-lens', 'healthgrid'],
  },
  {
    id: 'systems-sec',
    label: 'Linux & Security',
    note: 'Studying host telemetry, threat containment, and minimal reversible remediation at kernel level.',
    projectIds: ['kavacha'],
  },
  {
    id: 'web-realtime',
    label: 'Web & Real-Time',
    note: 'Building accessible React + Firebase interfaces for live queue coordination and interactive financial literacy.',
    projectIds: ['ghost-queue', 'finteens'],
  },
  {
    id: 'graphics-sim',
    label: 'WebGL2 & Simulation',
    note: 'Experimenting with plain Three.js, coastal drift particle simulation, and multi-pass analytical overlays.',
    projectIds: ['aavarta'],
  },
];

export const EducationSection: React.FC<EducationSectionProps> = ({
  onOpenProjects,
  onOpenCertificates,
}) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(RUNWAY_PHASES[0].id);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(APPLIED_TRACKS[0].id);
  const previewCerts = CERTIFICATES_DATA.slice(0, 3);

  const activePhase = RUNWAY_PHASES.find((p) => p.id === selectedPhaseId) ?? RUNWAY_PHASES[0];
  const activeTrack = APPLIED_TRACKS.find((t) => t.id === selectedTrackId) ?? APPLIED_TRACKS[0];
  const trackProjects = PROJECTS_DATA.filter((p) => activeTrack.projectIds.includes(p.id));
  const awardCount = ACHIEVEMENTS_DATA.filter((a) => a.category === 'Competition Award').length;

  return (
    <section id="education" className="portfolio-section section-atmo-yellow">
      <div className="section-container">
        <div className="section-inner">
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

          <div className="education-bento-grid">
            {/* Left: Degree Card + Interactive Semester 1-8 Runway */}
            <div className="education-main-col">
              {EDUCATION_DATA.map((item) => (
                <div
                  key={item.id}
                  className="responsive-card spotlight-surface reveal-card education-degree-card"
                >
                  <div className="education-degree-top">
                    <div className="education-degree-id">
                      <div className="education-icon-box" aria-hidden="true">
                        <GraduationCap size={20} />
                      </div>
                      <div>
                        <h3 className="education-degree-title">{item.degree}</h3>
                        <div className="education-degree-inst">{item.institution}</div>
                        <div className="education-degree-loc">
                          <MapPin size={13} aria-hidden="true" />
                          <span>{item.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="education-period-pill">
                      <Calendar size={13} color="var(--color-yellow)" aria-hidden="true" />
                      <span>{item.period}</span>
                    </div>
                  </div>

                  <p className="education-degree-desc">{item.description}</p>

                  <div className="education-highlights">
                    {item.highlights.map((hl) => (
                      <div key={hl} className="education-highlight-item">
                        <CheckCircle
                          size={15}
                          aria-hidden="true"
                          style={{ color: 'var(--color-yellow)', flexShrink: 0, marginTop: '2px' }}
                        />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>

                  {/* Interactive 4-Year B.Tech Runway */}
                  <div className="education-runway">
                    <div className="education-runway-head">
                      <span>2025 – 2029 Degree Progression</span>
                      <span className="education-runway-status">{activePhase.status}</span>
                    </div>

                    <div
                      className="education-runway-tabs"
                      role="group"
                      aria-label="Select B.Tech academic phase"
                    >
                      {RUNWAY_PHASES.map((phase) => {
                        const isSelected = phase.id === selectedPhaseId;
                        return (
                          <button
                            key={phase.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedPhaseId(phase.id)}
                            className={`education-phase-pill ${isSelected ? 'active' : ''}`}
                          >
                            <strong>{phase.label}</strong>
                            <span>{phase.window}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="education-runway-panel">
                      <div className="education-runway-title">{activePhase.focusTitle}</div>
                      <p className="education-runway-summary">{activePhase.focusSummary}</p>
                      <div className="education-runway-pillars">
                        {activePhase.pillars.map((pillar) => (
                          <span key={pillar}>{pillar}</span>
                        ))}
                      </div>
                    </div>

                    {/* Derived Output Telemetry */}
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
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Campus Community & Self-Directed Applied Learning */}
            <aside
              className="responsive-card spotlight-surface reveal-card education-companion-card"
              aria-label="Campus community and applied tracks"
            >
              <div className="education-companion-top">
                <div className="education-companion-kicker">
                  <Users size={15} color="var(--color-yellow)" aria-hidden="true" />
                  <span>Campus &amp; Self-Directed Learning</span>
                </div>
                <p className="education-companion-copy">
                  Pairing first-year engineering fundamentals at GRIET with active community organizing in{' '}
                  <strong>GDGoC GRIET</strong> and hands-on system prototyping outside coursework.
                </p>
              </div>

              <div className="education-tracks-block">
                <div className="education-tracks-head">
                  <Compass size={14} color="var(--color-yellow)" aria-hidden="true" />
                  <span>Applied Study Tracks</span>
                </div>

                <div
                  className="education-track-pills"
                  role="group"
                  aria-label="Filter applied learning track"
                >
                  {APPLIED_TRACKS.map((track) => {
                    const isSelected = track.id === selectedTrackId;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedTrackId(track.id)}
                        className={`education-track-pill ${isSelected ? 'active' : ''}`}
                      >
                        {track.label}
                      </button>
                    );
                  })}
                </div>

                <div className="education-track-detail">
                  <p className="education-track-note">{activeTrack.note}</p>

                  <div className="education-track-projects">
                    {trackProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => onOpenProjects?.(proj.id)}
                        className="education-track-project-btn"
                      >
                        <div>
                          <div className="education-track-project-name">{proj.title}</div>
                          <div className="education-track-project-cat">{proj.category}</div>
                        </div>
                        <ArrowUpRight size={15} color="var(--color-yellow)" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Certificates & Accreditations (rendered automatically when populated) */}
          {CERTIFICATES_DATA.length > 0 && (
            <div
              style={{
                marginTop: '48px',
                paddingTop: '36px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div className="education-certs-header-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'var(--color-yellow-soft)',
                      color: 'var(--color-yellow)',
                    }}
                  >
                    <Award size={20} />
                  </div>
                  <h3
                    style={{
                      fontSize: '19px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      letterSpacing: '-0.01em',
                      margin: 0,
                    }}
                  >
                    Highlighted Certificates &amp; Awards
                  </h3>
                </div>

                {onOpenCertificates && CERTIFICATES_DATA.length > previewCerts.length && (
                  <button
                    type="button"
                    onClick={onOpenCertificates}
                    className="section-archive-btn section-archive-btn--yellow"
                  >
                    <span>View All Certificates ({CERTIFICATES_DATA.length})</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="education-certs-grid">
                {previewCerts.map((cert) => (
                  <article
                    key={cert.id}
                    className="responsive-card spotlight-surface education-cert-card"
                  >
                    <div>
                      <div className="education-cert-top">
                        <span className="education-cert-date">{cert.date}</span>
                        {cert.badge && <span className="education-cert-badge">{cert.badge}</span>}
                      </div>

                      <h4 className="education-cert-title">{cert.title}</h4>
                      <div className="education-cert-issuer">{cert.issuer}</div>
                      <p className="education-cert-desc">{cert.description}</p>
                    </div>

                    <div>
                      {cert.skills.length > 0 && (
                        <div className="education-cert-skills">
                          {cert.skills.map((skill) => (
                            <span key={skill} className="education-cert-skill">
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      {(cert.projectRef || cert.credentialUrl) && (
                        <div className="education-cert-actions">
                          {cert.projectRef && onOpenProjects && (
                            <button
                              type="button"
                              onClick={() => onOpenProjects(cert.projectRef)}
                              className="education-cert-link-btn"
                            >
                              <span>Inspect Project</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </button>
                          )}

                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="education-cert-link-btn"
                            >
                              <span>View Credential</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
export default EducationSection;
