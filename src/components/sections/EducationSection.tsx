import React from 'react';
import { EDUCATION_DATA } from '../../config/portfolioData';
import { GraduationCap, Award, Calendar, MapPin, ShieldCheck, CheckCircle } from 'lucide-react';

export const EducationSection: React.FC = () => {
  return (
    <section id="education" className="portfolio-section">
      <div className="section-container">
        <div className="section-inner">
          {/* Section Pill Label */}
          <div className="section-pill">
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-yellow)',
              }}
            />
            02 / Education & Credentials
          </div>

          <h2 className="section-heading">
            Academic Foundation & <span style={{ color: 'var(--color-yellow)' }}>Engineering Grounding</span>.
          </h2>

          <p className="section-lead">
            Formal undergraduate engineering studies alongside active technical community participation and self-driven system development.
          </p>

          {/* ================================================================= */}
          {/* SUBSECTION 1: ACADEMIC EDUCATION */}
          {/* ================================================================= */}
          <div style={{ marginBottom: '52px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              <div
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
                <GraduationCap size={20} />
              </div>
              <div>
                <h3
                  style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.01em',
                    margin: 0,
                  }}
                >
                  Undergraduate Education
                </h3>
              </div>
            </div>

            {/* Academic Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {EDUCATION_DATA.map((item) => (
                <div
                  key={item.id}
                  className="responsive-card"
                  style={{
                    background: 'var(--bg-card)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                      marginBottom: '14px',
                    }}
                  >
                    <div>
                      <h4
                        style={{
                          fontSize: '20px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          marginBottom: '6px',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {item.degree}
                      </h4>
                      <div
                        style={{
                          fontSize: '15px',
                          fontWeight: 600,
                          color: 'var(--color-yellow)',
                          marginBottom: '4px',
                        }}
                      >
                        {item.institution}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '13px',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <MapPin size={13} />
                        <span>{item.location}</span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--bg-pill)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Calendar size={13} color="var(--color-yellow)" />
                      <span>{item.period}</span>
                    </div>
                  </div>

                  <p
                    style={{
                      fontSize: '14.5px',
                      color: 'var(--text-secondary)',
                      lineHeight: '1.6',
                      marginBottom: '16px',
                    }}
                  >
                    {item.description}
                  </p>

                  {/* Highlights list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {item.highlights.map((hl, hIdx) => (
                      <div
                        key={hIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px',
                          fontSize: '13.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <CheckCircle
                          size={15}
                          style={{
                            color: 'var(--color-yellow)',
                            flexShrink: 0,
                            marginTop: '2px',
                          }}
                        />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ================================================================= */}
          {/* SUBSECTION 2: CERTIFICATES & CREDENTIALS (VISUALLY DISTINCT) */}
          {/* ================================================================= */}
          <div
            style={{
              paddingTop: '36px',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              <div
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
              <div>
                <h3
                  style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.01em',
                    margin: 0,
                  }}
                >
                  Certificates & Accreditations
                </h3>
              </div>
            </div>

            {/* Separate Distinct Credentials Container */}
            <div
              className="responsive-card"
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                border: '1px dashed var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '18px',
              }}
            >
              <div
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-pill)',
                  color: 'var(--color-yellow)',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={24} />
              </div>
              <div>
                <h4
                  style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    margin: '0 0 4px 0',
                  }}
                >
                  Verified Credentials Section
                </h4>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                    margin: 0,
                  }}
                >
                  External certifications and technical accreditations will be indexed here as they are formally completed and verified. Studies and project work are actively ongoing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default EducationSection;
