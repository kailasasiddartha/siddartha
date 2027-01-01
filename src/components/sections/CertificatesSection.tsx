import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  X,
} from 'lucide-react';
import { CERTIFICATES_DATA } from '../../config/portfolioData';
import { CertificateItem } from '../../types';

interface CertificatesSectionProps {
  id?: string;
  certificates?: CertificateItem[];
  onOpenProjects?: (projectId?: string) => void;
  headerSlot?: React.ReactNode;
}

// Staggered horizontal folder-tab positions matching physical filing cabinet stack
const TAB_OFFSETS = ['7%', '54%', '23%', '61%', '14%', '45%', '26%'];

function getPreviewAsset(cert: CertificateItem): { src: string; isPdf: boolean } | null {
  if (!cert.assetUrl) return null;
  return {
    src: cert.assetUrl,
    isPdf: cert.assetUrl.toLowerCase().endsWith('.pdf'),
  };
}

function getCategoryLabel(cert: CertificateItem): string {
  if (['Telangana State Winner', '2nd Place', 'Top 10 Finalist'].includes(cert.badge ?? '')) {
    return cert.badge?.toUpperCase() ?? 'AWARD';
  }
  if (cert.title.toLowerCase().includes('workshop') || cert.title.toLowerCase().includes('devfest')) {
    return 'WORKSHOP & EVENT';
  }
  return 'HACKATHON';
}

export const CertificatesSection: React.FC<CertificatesSectionProps> = ({
  id = 'certifications',
  certificates = CERTIFICATES_DATA,
  onOpenProjects,
  headerSlot,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  // Stack back-to-front so flagship item (index 0) sits at the front bottom in Deep Navy
  const stackedItems = useMemo(
    () =>
      certificates
        .map((cert, originalIndex) => ({ cert, originalIndex }))
        .reverse(),
    [certificates],
  );

  const activeCert =
    selectedIndex !== null ? (certificates[selectedIndex] ?? null) : null;

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      if (certificates.length === 0) return;
      setSelectedIndex((prev) =>
        prev === null
          ? 0
          : (prev + delta + certificates.length) % certificates.length,
      );
    },
    [certificates.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeCert && !dialog.open) {
      dialog.showModal();
    } else if (!activeCert && dialog.open) {
      dialog.close();
    }
  }, [activeCert]);

  // ArrowLeft / ArrowRight navigation while modal is open
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, handleStep]);

  // Safari fallback for `<dialog closedby="any">` light-dismiss outside bounds
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const activeAsset = activeCert ? getPreviewAsset(activeCert) : null;
  const formattedCounter =
    selectedIndex !== null
      ? `${String(selectedIndex + 1).padStart(2, '0')} / ${String(certificates.length).padStart(2, '0')}`
      : '';
  const viewerTitleId = `${id}-viewer-title`;

  return (
    <section
      id={id}
      className="portfolio-section certs-cabinet-section"
      aria-labelledby={`${id}-heading`}
    >
      <div className="section-container">
        <div className="certs-cabinet-card">
          {headerSlot}

          <div className="certs-cabinet-header">
            <div className="certs-cabinet-title-wrap">
              <p className="certs-cabinet-kicker">
                verified credentials, workshops &amp; hackathons
              </p>
              <h2 id={`${id}-heading`} className="certs-cabinet-heading">
                Certifications
              </h2>
            </div>

            <div className="certs-cabinet-meta">
              <span className="certs-cabinet-hint">
                <span className="hint-desktop">
                  HOVER A FILE TAB TO PULL &middot; CLICK TO OPEN VIEWER
                </span>
                <span className="hint-touch">
                  TAP ANY FILE TAB TO OPEN CERTIFICATE
                </span>
              </span>
            </div>
          </div>

          <div
            className="certs-folder-stack"
            role="list"
            aria-label="Verified certificates stacked folders"
          >
            {stackedItems.map(({ cert, originalIndex }, stackIdx) => {
              const isFront = stackIdx === stackedItems.length - 1;
              const toneClass = isFront
                ? 'cert-folder--front'
                : `cert-folder--tone-${stackIdx % 6}`;
              const tabOffset = TAB_OFFSETS[stackIdx % TAB_OFFSETS.length];

              return (
                <div
                  key={cert.id}
                  role="listitem"
                  className="cert-folder-slot"
                  style={{ '--stack-index': stackIdx } as React.CSSProperties}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(originalIndex)}
                    className={`cert-folder-btn ${toneClass}`}
                    aria-label={`${cert.title} — ${cert.issuer} (${cert.date}). Click to open certificate viewer.`}
                  >
                    <span className="cert-hover-card" aria-hidden="true">
                      {cert.assetUrl && !cert.assetUrl.toLowerCase().endsWith('.pdf') ? (
                        <img
                          src={cert.thumbUrl ?? cert.assetUrl}
                          alt=""
                          width={52}
                          height={36}
                          className="cert-hover-thumb"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="cert-hover-thumb cert-hover-thumb--pdf">
                          PDF
                        </span>
                      )}
                      <span className="cert-hover-text">
                        <span className="cert-hover-kicker">
                          {cert.issuer} &middot; {cert.date}
                        </span>
                        <span className="cert-hover-title">{cert.title}</span>
                      </span>
                      <span className="cert-hover-cta">
                        <span>Open viewer</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </span>
                    </span>

                    <span
                      className="cert-folder-tab"
                      style={{ '--tab-left': tabOffset } as React.CSSProperties}
                    >
                      <span className="cert-folder-tab-label">
                        {cert.tabLabel ?? cert.title}
                      </span>
                    </span>

                    <span className="cert-folder-sheet">
                      {isFront && (
                        <span className="cert-front-footer" aria-hidden="true">
                          <span className="cert-front-index">
                            {String(certificates.length).padStart(2, '0')} VERIFIED
                          </span>
                          <span className="cert-front-issuer">{cert.issuer}</span>
                        </span>
                      )}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Native `<dialog closedby="any">` Certificate Viewer Modal */}
      <dialog
        ref={dialogRef}
        className="cert-viewer-dialog"
        aria-labelledby={viewerTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          if (dialogRef.current) {
            dialogRef.current.returnValue = '';
          }
          setSelectedIndex(null);
        }}
      >
        {activeCert && (
          <div className="cert-viewer-shell">
            <div className="cert-viewer-topbar">
              <div className="cert-viewer-head-left">
                <div className="cert-viewer-badges">
                  <span className="cert-viewer-counter-pill">{formattedCounter}</span>
                  <span className="cert-viewer-category-pill">
                    {getCategoryLabel(activeCert)}
                  </span>
                  <span className="cert-viewer-date-pill">{activeCert.date}</span>
                </div>
                <h2 id={viewerTitleId} className="cert-viewer-title">
                  {activeCert.title}
                </h2>
                <p className="cert-viewer-issuer">{activeCert.issuer}</p>
              </div>

              <div className="cert-viewer-head-actions">
                {activeAsset && (
                  <a
                    href={activeAsset.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-viewer-fullsize-btn"
                  >
                    <span>Full size</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  autoFocus
                  onClick={() => dialogRef.current?.close()}
                  className="cert-viewer-close-btn"
                  aria-label="Close certificate viewer"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="cert-viewer-stage">
              {activeAsset ? (
                <div className="cert-viewer-mat">
                  {activeAsset.isPdf ? (
                    <iframe
                      key={activeCert.id}
                      src={`${activeAsset.src}#view=FitH`}
                      title={`Certificate PDF: ${activeCert.title}`}
                      className="cert-viewer-iframe"
                    />
                  ) : (
                    <img
                      key={activeCert.id}
                      src={activeAsset.src}
                      alt={activeCert.title}
                      width={1800}
                      height={1273}
                      className="cert-viewer-img"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </div>
              ) : (
                <div className="cert-viewer-empty">
                  <p>Verified credential record — preview asset unavailable.</p>
                </div>
              )}

              {(activeCert.description || (activeCert.skills && activeCert.skills.length > 0)) && (
                <div className="cert-viewer-details">
                  {activeCert.description && (
                    <p className="cert-viewer-desc">{activeCert.description}</p>
                  )}
                  {activeCert.skills && activeCert.skills.length > 0 && (
                    <div className="cert-viewer-skills">
                      {activeCert.skills.map((skill) => (
                        <span key={skill} className="cert-viewer-skill-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="cert-viewer-footer">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="cert-viewer-step-btn"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="cert-viewer-footer-center">
                {activeCert.projectRef && onOpenProjects ? (
                  <button
                    type="button"
                    onClick={() => {
                      const projectRef = activeCert.projectRef;
                      dialogRef.current?.close();
                      if (projectRef) onOpenProjects(projectRef);
                    }}
                    className="cert-viewer-project-link"
                  >
                    <span>Inspect Related Project</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                ) : (
                  <span className="cert-viewer-key-hint">
                    Use &larr; / &rarr; arrow keys or Esc to close
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleStep(1)}
                className="cert-viewer-step-btn"
              >
                <span>Next</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default CertificatesSection;
