import React from 'react';
import { ACHIEVEMENTS_DATA } from '../../config/portfolioData';
import { Trophy, Users, Award, Calendar, ExternalLink } from 'lucide-react';

export const ExperienceSection: React.FC = () => {
  return (
    <section id="experience" className="portfolio-section">
      <div className="section-container">
        <div className="section-inner">
          {/* Section Pill Label */}
          <div className="section-pill">
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-red)',
              }}
            />
            03 / Experience & Achievements
          </div>

          <h2 className="section-heading">
            Hackathons, Community Organizing & <span style={{ color: 'var(--color-red)' }}>Technical Activities</span>.
          </h2>

          <p className="section-lead">
            Competitive hackathons, collaborative community execution with GDGoC GRIET, and industry developer programs.
          </p>

          {/* Achievements Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(440px, 100%), 1fr))',
              gap: '20px',
            }}
          >
            {ACHIEVEMENTS_DATA.map((item) => (
              <div
                key={item.id}
                className="responsive-card"
                style={{
                  background: 'var(--bg-card)',
                  backdropFilter: 'blur(16px)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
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
                <div>
                  {/* Category & Year Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '14px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {item.category}
                    </span>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Calendar size={13} color="var(--text-muted)" />
                      <span>{item.year}</span>
                    </div>
                  </div>

                  {/* Title & Badge */}
                  <div style={{ marginBottom: '12px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '6px',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '18px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          margin: 0,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {item.title}
                      </h3>

                      {item.awardBadge && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 9px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--bg-pill)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-secondary)',
                            fontSize: '11.5px',
                            fontWeight: 700,
                          }}
                        >
                          {item.isTeamAward ? <Trophy size={12} /> : <Award size={12} />}
                          <span>{item.awardBadge}</span>
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        marginBottom: '2px',
                      }}
                    >
                      {item.event}
                    </div>

                    <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                      {item.organization}
                    </div>
                  </div>

                  {/* Description */}
                  <p
                    style={{
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      lineHeight: '1.6',
                      margin: '0 0 16px 0',
                    }}
                  >
                    {item.description}
                  </p>
                </div>

                {/* Team context tag */}
                {item.isTeamAward && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      borderTop: '1px solid var(--border-subtle)',
                      paddingTop: '12px',
                    }}
                  >
                    <Users size={14} color="var(--text-muted)" />
                    <span>Collaborative team hackathon submission</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
export default ExperienceSection;
