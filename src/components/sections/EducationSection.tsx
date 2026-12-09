import React from 'react';
import { CERTIFICATES_DATA, EDUCATION_DATA } from '../../config/portfolioData';
import { GraduationCap, Award, Calendar, MapPin, CheckCircle, ArrowUpRight } from 'lucide-react';

export const EducationSection: React.FC = () => {
  return (
    <section id="education" className="portfolio-section section-atmo-yellow">
      <div className="section-container">
        <div className="section-inner">
          {/* Section Pill Label */}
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
            02 / Education & Credentials
          </div>

          <h2 className="section-heading">
            Academic Foundation & <span style={{ color: 'var(--color-yellow)' }}>Engineering Grounding</span>.
          </h2>

          <p className="section-lead">
            Formal undergraduate engineering studies alongside active technical community participation and self-driven system development.
          </p>

          {/* Academic Education */}
          <div style={{ marginBottom: CERTIFICATES_DATA.length > 0 ? '52px' : 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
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
                  className="responsive-card reveal-card"
                  style={{
                    background: 'var(--bg-card)',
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
                        <MapPin size={13} aria-hidden="true" />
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
                      <Calendar size={13} color="var(--color-yellow)" aria-hidden="true" />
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
                    {item.highlights.map((hl) => (
                      <div
                        key={hl}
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
                          aria-hidden="true"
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

          {/* Certificates & Accreditations (rendered only when populated) */}
          {CERTIFICATES_DATA.length > 0 && (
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

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
                  gap: '16px',
                }}
              >
                {CERTIFICATES_DATA.map((cert) => (
                  <div
                    key={cert.id}
                    className="responsive-card"
                    style={{
                      background: 'var(--bg-card)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <h4
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        margin: '0 0 4px 0',
                      }}
                    >
                      {cert.title}
                    </h4>
                    <div
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: 'var(--color-yellow)',
                        marginBottom: '8px',
                      }}
                    >
                      {cert.issuer} · {cert.date}
                    </div>
                    <p
                      style={{
                        fontSize: '13.5px',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.5,
                        marginBottom: '12px',
                      }}
                    >
                      {cert.description}
                    </p>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 600,
                          color: 'var(--color-yellow)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <span>View Credential</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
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
