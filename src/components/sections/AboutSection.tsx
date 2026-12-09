import React from 'react';
import { EDUCATION_DATA, PERSONAL_INFO, PROJECTS_DATA } from '../../config/portfolioData';
import { Cpu, Globe, Shield, Terminal, ArrowUpRight, GraduationCap, MapPin, Users } from 'lucide-react';
import { AboutFocusExplorer } from './AboutFocusExplorer';

interface AboutSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenProjects }) => {
  const interestIcons = [
    <Cpu size={18} color="var(--color-green)" aria-hidden="true" />,
    <Globe size={18} color="var(--color-green)" aria-hidden="true" />,
    <Shield size={18} color="var(--color-green)" aria-hidden="true" />,
    <Terminal size={18} color="var(--color-green)" aria-hidden="true" />,
  ];

  const featuredProjects = PROJECTS_DATA.filter((proj) => proj.status === 'Featured');
  const primaryEdu = EDUCATION_DATA[0];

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

          {/* Top Bento Row: Narrative + Quick Snapshot */}
          <div className="about-bento-top">
            <div
              className="responsive-card reveal-card"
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
                    fontSize: '16px',
                    lineHeight: 1.7,
                    color: 'var(--text-secondary)',
                    marginBottom: idx === PERSONAL_INFO.aboutBio.length - 1 ? 0 : '16px',
                  }}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <aside
              className="responsive-card reveal-card about-snapshot-card"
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

              <div className="about-snapshot-tags">
                <span>AI/ML</span>
                <span>TypeScript</span>
                <span>React</span>
                <span>WebGL2</span>
                <span>Linux</span>
              </div>
            </aside>
          </div>

          <AboutFocusExplorer onOpenProjects={onOpenProjects} />

          {/* Core Technical Interests Grid */}
          <div style={{ marginBottom: '40px' }}>
            <h3 className="subsection-kicker">Primary Technical Interests</h3>

            <div className="about-interests-grid">
              {PERSONAL_INFO.interests.map((item, index) => (
                <div
                  key={item.title}
                  className="interactive-card reveal-card"
                  style={{
                    background: 'var(--bg-card)',
                    padding: '22px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      padding: '8px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--accent-soft)',
                      marginBottom: '12px',
                    }}
                  >
                    {interestIcons[index % interestIcons.length]}
                  </div>
                  <h4
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      marginBottom: '6px',
                    }}
                  >
                    {item.title}
                  </h4>
                  <p
                    style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.5,
                      margin: 0,
                    }}
                  >
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Highlighted Featured Project Work */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '16px',
              }}
            >
              <h3 className="subsection-kicker" style={{ margin: 0 }}>
                Key Focus Projects
              </h3>
              <a
                href="#projects"
                onClick={(e) => {
                  if (onOpenProjects) {
                    e.preventDefault();
                    onOpenProjects();
                  }
                }}
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--color-green)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>View Full Showcase ({PROJECTS_DATA.length})</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
                gap: '16px',
              }}
            >
              {featuredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="interactive-card reveal-card"
                  style={{
                    background: 'var(--bg-card)',
                    padding: '22px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '8px',
                      }}
                    >
                      <h4
                        style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          margin: 0,
                        }}
                      >
                        {proj.title}
                      </h4>
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--bg-pill)',
                          color: 'var(--text-muted)',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {proj.category}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: '13.5px',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.5,
                        marginBottom: '14px',
                      }}
                    >
                      {proj.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                    {proj.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: '11px',
                          padding: '2px 7px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-surface)',
                          color: 'var(--text-muted)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${proj.title} on GitHub`}
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>GitHub</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      )}
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${proj.title} Live Site`}
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'var(--color-green)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>Live Site</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {onOpenProjects && (
                      <button
                        type="button"
                        onClick={() => onOpenProjects(proj.id)}
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--text-muted)',
                        }}
                      >
                        Details
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutSection;
