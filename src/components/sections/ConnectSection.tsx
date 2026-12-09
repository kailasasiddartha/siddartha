import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';

const COLLABORATION_AREAS = [
  'Hackathon Teams',
  'AI & Agentic Prototypes',
  'Full-Stack Web Apps',
  'Systems & Security',
];

function formatHyderabadTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'IST (UTC+5:30)';
  }
}

export const ConnectSection: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState<string>(formatHyderabadTime);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setIstTime(formatHyderabadTime());
    }, 30000);
    return () => {
      window.clearInterval(intervalId);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.contact.email);
      setCopiedEmail(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${PERSONAL_INFO.contact.email}`;
    }
  };

  const socialChannels = [
    {
      label: 'LinkedIn',
      handle: 'in/siddarthakailasa',
      hint: 'Professional profile, internships & direct messages',
      href: PERSONAL_INFO.contact.linkedin,
      icon: <Linkedin size={20} aria-hidden="true" />,
    },
    {
      label: 'GitHub',
      handle: 'github.com/kailasasiddartha',
      hint: 'Repositories, hackathon builds & systems experiments',
      href: PERSONAL_INFO.contact.github,
      icon: <Github size={20} aria-hidden="true" />,
    },
  ];

  return (
    <section id="connect" className="portfolio-section section-atmo-blue">
      <div className="section-container">
        <div className="section-inner">
          <div className="section-pill">
            <span
              aria-hidden="true"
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

          <p className="section-lead" style={{ maxWidth: '720px', marginBottom: '32px' }}>
            Open to collaborating on hackathons, AI systems, and engineering projects. Reach out directly by email or connect on my verified profiles.
          </p>

          <div className="connect-bento-grid">
            {/* Primary Direct Email & Collaboration Focal Card */}
            <div className="responsive-card connect-primary-card reveal-card">
              <div className="connect-primary-top">
                <div className="connect-availability-pill">
                  <span className="status-pulse-dot" aria-hidden="true" />
                  <span>{PERSONAL_INFO.contact.availability}</span>
                </div>
              </div>

              <div className="connect-email-spotlight">
                <div className="connect-email-kicker">Direct Inbox</div>
                <a
                  href={`mailto:${PERSONAL_INFO.contact.email}`}
                  className="connect-email-display"
                >
                  {PERSONAL_INFO.contact.email}
                </a>
                <p className="connect-email-sub">
                  Best way to reach me for hackathon teams, project collaborations, or technical conversations.
                </p>
              </div>

              <div className="connect-primary-actions">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`connect-btn-primary ${copiedEmail ? 'copied' : ''}`}
                >
                  {copiedEmail ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span>Copied to clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${PERSONAL_INFO.contact.email}`}
                  className="connect-btn-secondary"
                >
                  <Mail size={16} aria-hidden="true" />
                  <span>Send Email</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>

                <span className="visually-hidden" role="status" aria-live="polite">
                  {copiedEmail ? 'Email address copied to clipboard' : ''}
                </span>
              </div>

              <div className="connect-collab-footer">
                <div className="connect-collab-label">Open to collaborate on</div>
                <div className="connect-collab-tags">
                  {COLLABORATION_AREAS.map((area) => (
                    <span key={area} className="connect-collab-tag">
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live Context + Social Profile Cards */}
            <div className="connect-right-col">
              <div className="connect-context-card reveal-card">
                <div className="connect-context-item">
                  <MapPin size={16} color="var(--color-blue)" aria-hidden="true" />
                  <div>
                    <div className="connect-context-label">Location</div>
                    <div className="connect-context-value">{PERSONAL_INFO.contact.location}</div>
                  </div>
                </div>

                <div className="connect-context-item">
                  <Clock size={16} color="var(--color-blue)" aria-hidden="true" />
                  <div>
                    <div className="connect-context-label">Local Time (IST)</div>
                    <div className="connect-context-value">{istTime}</div>
                  </div>
                </div>

                <div className="connect-context-item">
                  <GraduationCap size={16} color="var(--color-blue)" aria-hidden="true" />
                  <div>
                    <div className="connect-context-label">Campus &amp; Community</div>
                    <div className="connect-context-value">GRIET · GDGoC GRIET</div>
                  </div>
                </div>
              </div>

              {socialChannels.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="connect-channel-card interactive-card reveal-card"
                >
                  <div className="connect-channel-main">
                    <div className="connect-channel-icon">{item.icon}</div>
                    <div className="connect-channel-text">
                      <div className="connect-channel-title">{item.label}</div>
                      <div className="connect-channel-value">{item.handle}</div>
                      <div className="connect-channel-hint">{item.hint}</div>
                    </div>
                  </div>
                  <ArrowUpRight size={18} className="connect-channel-arrow" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default ConnectSection;
