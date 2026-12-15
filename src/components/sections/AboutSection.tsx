import React, { useState } from 'react';
import { EDUCATION_DATA, PERSONAL_INFO } from '../../config/portfolioData';
import { Cpu, Globe, Shield, Terminal, GraduationCap, MapPin, Users } from 'lucide-react';
import { FocusAreaId } from '../../types';
import { AboutFocusExplorer, FOCUS_LENSES } from './AboutFocusExplorer';
import { BraunFocusDeck } from './BraunFocusDeck';

interface AboutSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

const SNAPSHOT_TAGS: Array<{ label: string; focusId: FocusAreaId; telemetry: string }> = [
  { label: 'AI/ML', focusId: 'ai', telemetry: 'Multimodal CV & synthetic clinical cohorts' },
  { label: 'TypeScript', focusId: 'web', telemetry: 'Strict typed SPAs across all flagship UIs' },
  { label: 'React', focusId: 'web', telemetry: 'Interactive client interfaces & state engines' },
  { label: 'WebGL2', focusId: 'graphics', telemetry: '262,144 GPU drift particles in Aavarata' },
  { label: 'Linux', focusId: 'systems', telemetry: 'Live kernel SOC defense in Kavacha' },
];

const INTEREST_LENS_MAP: FocusAreaId[] = ['ai', 'web', 'systems', 'graphics'];

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenProjects }) => {
  const [activeFocusId, setActiveFocusId] = useState<FocusAreaId>('ai');

  const interestIcons = [
    <Cpu size={18} color="var(--color-green)" aria-hidden="true" />,
    <Globe size={18} color="var(--color-green)" aria-hidden="true" />,
    <Shield size={18} color="var(--color-green)" aria-hidden="true" />,
    <Terminal size={18} color="var(--color-green)" aria-hidden="true" />,
  ];

  const primaryEdu = EDUCATION_DATA[0];
  const activeLens = FOCUS_LENSES.find((l) => l.id === activeFocusId) ?? FOCUS_LENSES[0];

  return (
    <section id="about" className="portfolio-section section-atmo-green">
      <div className="section-container">
        <div className="section-inner">
          <div className="section-pill">
            <span
              aria-hidden="true"
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-green)',
              }}
            />
            01 / About Me
          </div>

          <h2 className="section-heading" style={{ marginBottom: '24px' }}>
            Building practical technology through <span style={{ color: 'var(--color-green)' }}>systems curiosity</span> and empirical experimentation.
          </h2>

          {/* Top Row: Narrative Bio + 3D Braun Focus Cassette Deck */}
          <div className="about-bento-top about-bento-deck-row">
            <div
              className="responsive-card spotlight-surface reveal-card"
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {PERSONAL_INFO.aboutBio.map((paragraph, idx) => (
                <p
                  key={idx}
                  style={{
                    fontSize: '15.5px',
                    lineHeight: 1.68,
                    color: 'var(--text-secondary)',
                    marginBottom: idx === PERSONAL_INFO.aboutBio.length - 1 ? 0 : '14px',
                  }}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <BraunFocusDeck selectedId={activeFocusId} onSelectId={setActiveFocusId} />
          </div>

          {/* Middle Row: Profile Snapshot + Engineering Focus Explorer */}
          <div className="about-bento-mid">
            <aside
              className="responsive-card spotlight-surface reveal-card about-snapshot-card"
              aria-label="Quick Profile Snapshot"
            >
              <div className="about-snapshot-header">Profile Snapshot</div>

              <div className="about-snapshot-list">
                {primaryEdu && (
                  <div className="about-snapshot-item">
                    <GraduationCap size={16} color="var(--color-green)" aria-hidden="true" />
                    <div>
                      <div className="about-snapshot-label">Program</div>
                      <div className="about-snapshot-value">B.Tech at GRIET ({primaryEdu.period})</div>
                    </div>
                  </div>
                )}

                <div className="about-snapshot-item">
                  <Users size={16} color="var(--color-green)" aria-hidden="true" />
                  <div>
                    <div className="about-snapshot-label">Community</div>
                    <div className="about-snapshot-value">GDGoC GRIET</div>
                  </div>
                </div>

                <div className="about-snapshot-item">
                  <MapPin size={16} color="var(--color-green)" aria-hidden="true" />
                  <div>
                    <div className="about-snapshot-label">Base</div>
                    <div className="about-snapshot-value">{PERSONAL_INFO.contact.location}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="about-snapshot-stack-head">
                  <span>Click stack to switch focus lens</span>
                </div>
                <div className="about-snapshot-tags">
                  {SNAPSHOT_TAGS.map((tag) => {
                    const isMatched = tag.focusId === activeFocusId;
                    return (
                      <button
                        key={tag.label}
                        type="button"
                        aria-pressed={isMatched}
                        title={tag.telemetry}
                        onClick={() => setActiveFocusId(tag.focusId)}
                        className={`about-stack-chip ${isMatched ? 'active' : ''}`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            <AboutFocusExplorer
              selectedId={activeFocusId}
              onSelectId={setActiveFocusId}
              onOpenProjects={onOpenProjects}
            />
          </div>

          {/* Synchronized Technical Interests Grid */}
          <div>
            <div className="about-section-subrow">
              <h3 className="subsection-kicker" style={{ margin: 0 }}>
                Primary Technical Interests
              </h3>
              <span className="about-active-lens-hint">
                Synced lens: <strong>{activeLens.label}</strong>
              </span>
            </div>

            <div className="about-interests-grid">
              {PERSONAL_INFO.interests.map((item, index) => {
                const targetLensId = INTEREST_LENS_MAP[index % INTEREST_LENS_MAP.length];
                const isActive = targetLensId === activeFocusId;
                return (
                  <button
                    key={item.title}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFocusId(targetLensId)}
                    className={`interactive-card spotlight-surface reveal-card about-interest-card ${
                      isActive ? 'active' : ''
                    }`}
                  >
                    <div className="about-interest-top">
                      <span className="about-interest-icon">
                        {interestIcons[index % interestIcons.length]}
                      </span>
                      {isActive && <span className="about-interest-badge">Active Lens</span>}
                    </div>
                    <span className="about-interest-title">{item.title}</span>
                    <span className="about-interest-desc">{item.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutSection;
