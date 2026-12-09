import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  X,
} from 'lucide-react';
import { PERSONAL_INFO } from '../../config/portfolioData';

export const COLLABORATION_AREAS = [
  'Hackathon Teams',
  'AI & Agentic Prototypes',
  'Full-Stack Web Apps',
  'Systems & Security',
] as const;

export type CollaborationArea = (typeof COLLABORATION_AREAS)[number];

export interface ConnectHint {
  area?: CollaborationArea;
  projectTitle?: string;
}

interface ConnectSectionProps {
  connectHint?: ConnectHint | null;
  onClearConnectHint?: () => void;
}

const DEFAULT_STAGE_CUE =
  'Open to hackathons, AI builds, and practical engineering collaborations.';

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

export const ConnectSection: React.FC<ConnectSectionProps> = ({
  connectHint,
  onClearConnectHint,
}) => {
  const copyTimerRef = useRef<number | null>(null);
  const lastLiveMsgRef = useRef<string>('');

  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const announceCopyStatus = useCallback((baseMessage: string) => {
    // Append a non-breaking space when repeating identical messages so VoiceOver re-announces.
    const nextMessage =
      baseMessage === lastLiveMsgRef.current ? `${baseMessage}\u00A0` : baseMessage;
    lastLiveMsgRef.current = nextMessage;
    setLiveAnnouncement('');
    window.requestAnimationFrame(() => setLiveAnnouncement(nextMessage));
  }, []);

  const handleCopyEmail = async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    let succeeded = false;
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.contact.email);
      succeeded = true;
    } catch {
      try {
        succeeded = legacyCopy(PERSONAL_INFO.contact.email);
      } catch {
        succeeded = false;
      }
    }

    setCopyStatus(succeeded ? 'copied' : 'failed');
    announceCopyStatus(succeeded ? 'Email copied to clipboard' : 'Copy failed');

    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      setLiveAnnouncement('');
    }, 2200);
  };

  const mailSubject = connectHint?.projectTitle
    ? `Discussing ${connectHint.projectTitle}${connectHint.area ? ` (${connectHint.area})` : ''}`
    : 'Let’s Collaborate';

  const mailBody = connectHint?.projectTitle
    ? `Hey Siddartha,\n\nI saw your work on ${connectHint.projectTitle} and would like to connect${connectHint.area ? ` around ${connectHint.area}` : ''}.`
    : '';

  const mailtoHref = mailBody
    ? `mailto:${PERSONAL_INFO.contact.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`
    : `mailto:${PERSONAL_INFO.contact.email}?subject=${encodeURIComponent(mailSubject)}`;

  const stageCue = connectHint?.projectTitle
    ? `Reaching out regarding ${connectHint.projectTitle}. Launch your prefilled email draft below.`
    : DEFAULT_STAGE_CUE;

  return (
    <section
      id="connect"
      className="portfolio-section section-atmo-blue connect-stage-section"
    >
      <div className="section-container connect-stage-container">
        <div className="connect-stage-content reveal-card">
          <div className="connect-kicker-row">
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
              04 / Let&apos;s Connect
            </div>

            <div className="connect-status-badge">
              <span className="status-pulse-dot" aria-hidden="true" />
              <span>Available for builds</span>
            </div>
          </div>

          {connectHint?.projectTitle && (
            <div className="connect-project-chip">
              <span>Re: {connectHint.projectTitle}</span>
              {onClearConnectHint && (
                <button
                  type="button"
                  onClick={onClearConnectHint}
                  className="connect-project-clear"
                  aria-label="Clear project reference"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          <h2 className="connect-stage-heading">
            Let&apos;s build{' '}
            <span className="connect-heading-accent">practical impact</span> together.
          </h2>

          <p className="connect-stage-cue">{stageCue}</p>

          <div className="connect-cta-stack">
            <a href={mailtoHref} className="connect-email-cta">
              <span className="connect-email-address">{PERSONAL_INFO.contact.email}</span>
              <span className="connect-email-orb" aria-hidden="true">
                <ArrowUpRight size={20} strokeWidth={2.3} />
              </span>
            </a>

            <div className="connect-draft-preview">
              {connectHint?.projectTitle ? (
                <>Prefills subject: &ldquo;{mailSubject}&rdquo;</>
              ) : (
                <>Opens default email app &middot; Or copy address below</>
              )}
            </div>
          </div>

          <div className="connect-utility-row">
            <span className="connect-copy-group">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="connect-utility-pill"
                data-copied={copyStatus === 'copied' ? '' : undefined}
                data-failed={copyStatus === 'failed' ? '' : undefined}
              >
                {copyStatus === 'copied' ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                <span>
                  {copyStatus === 'copied'
                    ? 'Email copied'
                    : copyStatus === 'failed'
                      ? 'Copy blocked — use email pill'
                      : 'Copy Email'}
                </span>
              </button>
              <span className="visually-hidden" role="status">
                {liveAnnouncement}
              </span>
            </span>

            <a
              href={PERSONAL_INFO.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="connect-utility-pill"
            >
              <Github size={15} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={13} className="connect-utility-arrow" aria-hidden="true" />
            </a>

            <a
              href={PERSONAL_INFO.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="connect-utility-pill"
            >
              <Linkedin size={15} aria-hidden="true" />
              <span>LinkedIn</span>
              <ArrowUpRight size={13} className="connect-utility-arrow" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
