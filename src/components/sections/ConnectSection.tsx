import React from 'react';
import { Github, Linkedin, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';

export const ConnectSection: React.FC = () => {
  const contactCards = [
    {
      label: 'LinkedIn',
      value: 'in/siddarthakailasa',
      hint: 'Professional profile & messages',
      href: PERSONAL_INFO.contact.linkedin,
      external: true,
      icon: <Linkedin size={20} />,
      iconBg: 'var(--color-blue-soft)',
      iconColor: 'var(--color-blue)',
    },
    {
      label: 'GitHub',
      value: 'github.com/kailasasiddartha',
      hint: 'Open-source repositories & code',
      href: PERSONAL_INFO.contact.github,
      external: true,
      icon: <Github size={20} />,
      iconBg: 'var(--color-blue-soft)',
      iconColor: 'var(--color-blue)',
    },
    {
      label: 'Email',
      value: PERSONAL_INFO.contact.email,
      hint: 'Direct email for inquiries',
      href: `mailto:${PERSONAL_INFO.contact.email}`,
      external: false,
      icon: <Mail size={20} />,
      iconBg: 'var(--color-blue-soft)',
      iconColor: 'var(--color-blue)',
    },
  ];

  return (
    <section id="connect" className="portfolio-section">
      <div className="section-container">
        <div className="section-inner">
          {/* Section Pill Label */}
          <div className="section-pill">
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-blue)',
              }}
            />
            04 / Let's Connect
          </div>

          <h2 className="section-heading">
            Let's connect and build <span style={{ color: 'var(--color-blue)' }}>practical impact</span> together.
          </h2>

          <p className="section-lead" style={{ maxWidth: '740px', marginBottom: '28px' }}>
            Whether you want to discuss AI systems, collaborate on an engineering project, or explore hackathon ideas, feel free to reach out directly through my verified public profiles.
          </p>

          {/* Status & Location Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '32px',
              paddingBottom: '20px',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13.5px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-green)',
                  flexShrink: 0,
                }}
              />
              <span>{PERSONAL_INFO.contact.availability}</span>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                color: 'var(--text-muted)',
              }}
            >
              <MapPin size={14} color="var(--color-blue)" />
              <span>{PERSONAL_INFO.contact.location}</span>
            </div>
          </div>

          {/* Direct Contact Cards Grid (matching About / Experience / Projects cards) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
              gap: '16px',
            }}
          >
            {contactCards.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="responsive-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '18px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  textDecoration: 'none',
                  color: 'var(--text-primary)',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'transform var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.borderColor = 'var(--border-light)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-sm)',
                      background: item.iconBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: item.iconColor,
                    }}
                  >
                    {item.icon}
                  </div>
                  <ArrowUpRight size={18} color="var(--text-secondary)" />
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      marginBottom: '4px',
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: 'var(--color-blue)',
                      marginBottom: '6px',
                      wordBreak: 'break-word',
                    }}
                  >
                    {item.value}
                  </div>
                  <div
                    style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {item.hint}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
export default ConnectSection;
