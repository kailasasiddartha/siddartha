import React from 'react';
import { PERSONAL_INFO, PROJECTS_DATA } from '../../config/portfolioData';
import { Cpu, Globe, Shield, Terminal, ArrowUpRight } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const interestIcons = [
    <Cpu size={18} color="var(--color-green)" />,
    <Globe size={18} color="var(--color-green)" />,
    <Shield size={18} color="var(--color-green)" />,
    <Terminal size={18} color="var(--color-green)" />,
  ];

  return (
    <section id="about" className="portfolio-section">
      <div className="section-container">
        <div className="section-inner">
          {/* Section Pill Label */}
          <div className="section-pill">
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-green)',
              }}
            />
            01 / About Me
          </div>

          {/* Heading */}
          <h2 className="section-heading" style={{ marginBottom: '24px' }}>
            Building practical technology through <span style={{ color: 'var(--color-green)' }}>systems curiosity</span> and empirical experimentation.
          </h2>

          {/* First-person Narrative Bio */}
          <div
            className="responsive-card"
            style={{
              background: 'var(--bg-card)',
              backdropFilter: 'blur(16px)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '36px',
            }}
          >
            {PERSONAL_INFO.aboutBio.map((paragraph, idx) => (
              <p
                key={idx}
                style={{
                  fontSize: '16.5px',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  marginBottom: idx === PERSONAL_INFO.aboutBio.length - 1 ? 0 : '18px',
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Core Technical Interests Grid */}
          <div style={{ marginBottom: '40px' }}>
            <h3
              style={{
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '16px',
              }}
            >
              Primary Technical Interests
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
                gap: '16px',
              }}
            >
              {PERSONAL_INFO.interests.map((item, index) => (
                <div
                  key={index}
                  style={{
                    background: 'var(--bg-card)',
                    padding: '22px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'transform var(--transition-fast), border-color var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.borderColor = 'var(--border-light)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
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

          {/* Highlighted Project Work (Referenced in Context) */}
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
              <h3
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  margin: 0,
                }}
              >
                Key Focus Projects
              </h3>
              <a
                href="#projects"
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
                <span>View Full Showcase</span>
                <ArrowUpRight size={14} />
              </a>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
                gap: '16px',
              }}
            >
              {PROJECTS_DATA.map((proj) => (
                <div
                  key={proj.id}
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
                    {proj.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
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
                      gap: '12px',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border-subtle)',
                    }}
                  >
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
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
                        <ArrowUpRight size={13} />
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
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
                        <ArrowUpRight size={13} />
                      </a>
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
