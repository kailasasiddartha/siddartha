import React, { useState } from 'react';
import { EDUCATION_DATA, PERSONAL_INFO } from '../../config/portfolioData';
import { GraduationCap, MapPin, Users } from 'lucide-react';
import { FocusAreaId } from '../../types';
import { AboutFocusExplorer } from './AboutFocusExplorer';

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

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenProjects }) => {
  const [activeFocusId, setActiveFocusId] = useState<FocusAreaId>('ai');
  const primaryEdu = EDUCATION_DATA[0];

  return (
    <section id="about" className="portfolio-section section-atmo-green">
      <div className="section-container">
        <div className="section-inner about-blueprint-card">
          {/* 4 Registration Crosshairs */}
          <span className="blueprint-crosshair bp-tl" aria-hidden="true" />
          <span className="blueprint-crosshair bp-tr" aria-hidden="true" />
          <span className="blueprint-crosshair bp-bl" aria-hidden="true" />
          <span className="blueprint-crosshair bp-br" aria-hidden="true" />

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

          <h2 className="section-heading" style={{ marginBottom: '28px' }}>
            Building practical technology through <span style={{ color: 'var(--color-green)' }}>systems curiosity</span> and empirical experimentation.
          </h2>

          {/* Full Drafting Area Framed by Twin 3D Brushed-Steel Guide Rails */}
          <div className="about-blueprint-rails-area">
            {(['left', 'right'] as const).map((side) => (
              <div key={side} className={`blueprint-rail blueprint-rail-${side}`} aria-hidden="true">
                <span className="blueprint-rail-dim" />
                <div className="blueprint-rail-track">
                  <span className="blueprint-rail-backplate">
                    <span className="rail-screw-head" />
                  </span>
                  <span className="blueprint-rail-mount blueprint-rail-mount-top">
                    <span className="rail-screw-head" />
                  </span>
                  <span className="blueprint-rail-rod" />
                  <span className="blueprint-rail-mount blueprint-rail-mount-bottom">
                    <span className="rail-screw-head" />
                  </span>
                </div>
              </div>
            ))}

            {/* Top Blueprint Row: Narrative Bio + Riveted Profile Snapshot */}
            <div className="about-blueprint-top">
            <div className="about-blueprint-bio">
              {PERSONAL_INFO.aboutBio.map((paragraph, idx) => (
                <p
                  key={idx}
                  style={{
                    fontSize: '15.5px',
                    lineHeight: 1.72,
                    color: 'var(--text-secondary)',
                    marginBottom: idx === PERSONAL_INFO.aboutBio.length - 1 ? 0 : '16px',
                  }}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <aside
              className="about-snapshot-riveted about-snapshot-card"
              aria-label="Quick Profile Snapshot"
            >
              <span className="snapshot-rivet sr-tl" aria-hidden="true" />
              <span className="snapshot-rivet sr-tr" aria-hidden="true" />
              <span className="snapshot-rivet sr-bl" aria-hidden="true" />
              <span className="snapshot-rivet sr-br" aria-hidden="true" />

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
                  <span>Click stack to switch focus lens:</span>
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
          </div>

            {/* Optical Sliding Glass Reading Bar over Blueprint Matrix */}
            <AboutFocusExplorer
              selectedId={activeFocusId}
              onSelectId={setActiveFocusId}
              onOpenProjects={onOpenProjects}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutSection;
