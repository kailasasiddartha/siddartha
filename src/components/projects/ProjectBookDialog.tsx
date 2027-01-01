import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Github,
  Sparkles,
  X,
} from 'lucide-react';
import { CERTIFICATES_DATA } from '../../config/portfolioData';
import { ProjectItem } from '../../types';

interface ProjectBookDialogProps {
  project: ProjectItem | null;
  projectIndex: number;
  coverImage: string | null;
  onClose: () => void;
  onOpenFullShowcase?: (projectId?: string) => void;
}

const SPREAD_LABELS = [
  'Page 1 · Front Cover & Links',
  'Pages 2–3 · Overview & Stack',
  'Page 4 · Related Certificate',
] as const;

export const ProjectBookDialog: React.FC<ProjectBookDialogProps> = ({
  project,
  projectIndex,
  coverImage,
  onClose,
  onOpenFullShowcase,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [spread, setSpread] = useState<0 | 1 | 2>(0);

  const matchedCertificate = useMemo(() => {
    if (!project) return null;
    return CERTIFICATES_DATA.find((cert) => cert.projectRef === project.id) ?? null;
  }, [project]);

  useEffect(() => {
    setSpread(0);
  }, [project?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  const turnNext = useCallback(() => {
    setSpread((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : prev));
  }, []);

  const turnPrev = useCallback(() => {
    setSpread((prev) => (prev > 0 ? ((prev - 1) as 0 | 1 | 2) : prev));
  }, []);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, turnNext, turnPrev]);

  if (!project) {
    return <dialog ref={dialogRef} className="project-book-dialog" onClose={onClose} />;
  }

  const numLabel = String(projectIndex + 1).padStart(2, '0');
  const hiddenFaceProps = (hidden: boolean): React.HTMLAttributes<HTMLDivElement> =>
    hidden
      ? ({ 'aria-hidden': true, inert: '' } as React.HTMLAttributes<HTMLDivElement>)
      : {};
  const handleFaceClick = (direction: 'next' | 'prev') => {
    if (window.getSelection()?.toString()) return;
    if (direction === 'next') {
      turnNext();
    } else {
      turnPrev();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="project-book-dialog"
      aria-label={`${project.title} interactive project book`}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (
          target === dialogRef.current ||
          target.classList.contains('project-book-modal-shell') ||
          target.classList.contains('project-book-viewport')
        ) {
          onClose();
        }
      }}
    >
      <div className="project-book-modal-shell">
        <button
          type="button"
          className="project-book-close-btn"
          onClick={onClose}
          aria-label="Close book"
          autoFocus
        >
          <X size={18} aria-hidden="true" />
        </button>

        {/* 3D Book Stage */}
        <div className="project-book-viewport">
          <div className={`project-book-3d spread-${spread}`}>
            {/* Base Left Page (Inside Front Cover / Bookplate, revealed when spread >= 1) */}
            <div className="book-base-left" {...hiddenFaceProps(true)}>
              <div className="book-endpaper">
                <span className="book-endpaper-num">EDITION {numLabel}</span>
                <p className="book-endpaper-title">{project.title}</p>
                <p className="book-endpaper-sub">Siddartha Kailasa · Portfolio Archive</p>
              </div>
            </div>

            {/* Base Right Page (Inside Back Cover / Colophon, revealed when spread === 2) */}
            <div className="book-base-right" {...hiddenFaceProps(spread !== 2)}>
              <div className="book-colophon">
                <span className="book-page-kicker">Endpaper · Next Steps</span>
                <h4 className="book-colophon-title">Explore Further</h4>
                <p className="book-colophon-copy">
                  Jump into the full interactive project showcase or inspect the source repository and live deployment.
                </p>
                <div className="book-colophon-actions">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="book-link-primary"
                    >
                      <span>Open Live Site</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="book-link-secondary"
                    >
                      <Github size={14} aria-hidden="true" />
                      <span>Source on GitHub</span>
                    </a>
                  )}
                  {onOpenFullShowcase && (
                    <button
                      type="button"
                      className="book-link-secondary"
                      onClick={() => {
                        onClose();
                        onOpenFullShowcase(project.id);
                      }}
                    >
                      <Sparkles size={14} aria-hidden="true" />
                      <span>Open Full Showcase</span>
                    </button>
                  )}
                </div>
                <span className="book-page-number">End</span>
              </div>
            </div>

            {/* Turning Sheet 2 (Front = Page 3, Back = Page 4 Certificate) */}
            <div
              className={`book-leaf book-leaf-2 ${spread >= 2 ? 'is-turned' : ''}`}
              style={{ zIndex: spread >= 2 ? 3 : 2 }}
            >
              {/* Front of Sheet 2 -> Page 3: Tech Stack & Preview */}
              <div
                className="book-face book-face-front"
                onClick={spread === 1 ? () => handleFaceClick('next') : undefined}
                {...hiddenFaceProps(spread !== 1)}
              >
                <div className="book-page-inner">
                  <div className="book-page-header">
                    <span className="book-page-kicker">Page 03 · Architecture &amp; Stack</span>
                    <span className="book-page-num-tag">03</span>
                  </div>

                  {project.previewImage && (
                    <div className="book-page-screenshot">
                      <img
                        src={project.previewImage}
                        alt={`${project.title} live application preview`}
                        width={1024}
                        height={640}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  )}

                  <div className="book-section-block">
                    <h4 className="book-block-heading">Technologies Used</h4>
                    <div className="book-tags-wrap">
                      {project.tags.map((tag) => (
                        <span key={tag} className="book-tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {project.event && (
                    <div className="book-event-box">
                      <span className="book-event-label">Event / Milestone</span>
                      <span className="book-event-value">{project.event}</span>
                    </div>
                  )}

                  <div className="book-page-footer">
                    <span className="book-turn-hint">Click page to view certificate →</span>
                    <span className="book-page-number">3</span>
                  </div>
                </div>
              </div>

              {/* Back of Sheet 2 -> Page 4: Related Certificate */}
              <div
                className="book-face book-face-back"
                onClick={spread === 2 ? () => handleFaceClick('prev') : undefined}
                {...hiddenFaceProps(spread !== 2)}
              >
                <div className="book-page-inner book-cert-page">
                  <div className="book-page-header">
                    <span className="book-page-kicker">Page 04 · Related Certificate</span>
                    <span className="book-page-num-tag">04</span>
                  </div>

                  {matchedCertificate ? (
                    <div className="book-cert-content">
                      {matchedCertificate.assetUrl && (
                        <div className="book-cert-frame">
                          <img
                            src={matchedCertificate.assetUrl}
                            alt={matchedCertificate.title}
                            width={1800}
                            height={1273}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      )}
                      <div className="book-cert-meta">
                        <div className="book-cert-badge-row">
                          <Award size={14} aria-hidden="true" />
                          <span>{matchedCertificate.badge ?? 'Verified Certificate'}</span>
                        </div>
                        <h4 className="book-cert-title">{matchedCertificate.title}</h4>
                        <p className="book-cert-issuer">
                          {matchedCertificate.issuer} · {matchedCertificate.date}
                        </p>
                      </div>
                    </div>
                  ) : project.certificates && project.certificates.length > 0 ? (
                    <div className="book-cert-plate">
                      <div className="book-cert-plate-icon">
                        <FileCheck2 size={28} aria-hidden="true" />
                      </div>
                      <span className="book-cert-plate-kicker">Verified Recognition</span>
                      <h4 className="book-cert-title">{project.certificates[0]}</h4>
                      {project.event && (
                        <p className="book-cert-issuer">{project.event}</p>
                      )}
                      <div className="book-tags-wrap" style={{ justifyContent: 'center' }}>
                        {project.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="book-tag-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="book-cert-plate">
                      <div className="book-cert-plate-icon">
                        <Sparkles size={28} aria-hidden="true" />
                      </div>
                      <span className="book-cert-plate-kicker">Independent Production Build</span>
                      <h4 className="book-cert-title">{project.title}</h4>
                      <p className="book-cert-issuer">
                        Shipped &amp; deployed live without an external hackathon certificate—verified via live deployment and repository.
                      </p>
                    </div>
                  )}

                  <div className="book-page-footer">
                    <span className="book-turn-hint">← Click page to turn back</span>
                    <span className="book-page-number">4</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Turning Sheet 1 (Front = Page 1 Cover/Title/Links, Back = Page 2 Overview & Highlights) */}
            <div
              className={`book-leaf book-leaf-1 ${spread >= 1 ? 'is-turned' : ''}`}
              style={{ zIndex: spread === 0 ? 4 : 1 }}
            >
              {/* Front of Sheet 1 -> Page 1: Cover, Title & Links */}
              <div
                className="book-face book-face-front book-cover-front"
                onClick={spread === 0 ? () => handleFaceClick('next') : undefined}
                {...hiddenFaceProps(spread !== 0)}
              >
                <div className="book-page-inner book-front-page">
                  <div className="book-front-art">
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt={`${project.title} cover artwork`}
                        width={832}
                        height={1248}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="book-front-art-fallback">{numLabel}</div>
                    )}
                    <span className="book-front-edition">VOL. {numLabel}</span>
                  </div>

                  <div className="book-front-details">
                    <span className="book-page-kicker">{project.category}</span>
                    <h3 className="book-front-title">{project.title}</h3>
                    <p className="book-front-tagline">{project.tagline}</p>

                    <div
                      className="book-front-links"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="book-link-primary"
                        >
                          <span>Live Site</span>
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="book-link-secondary"
                        >
                          <Github size={13} aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="book-page-footer">
                    <span className="book-turn-hint">Click page to open book →</span>
                    <span className="book-page-number">1</span>
                  </div>
                </div>
              </div>

              {/* Back of Sheet 1 -> Page 2: Overview & Highlights */}
              <div
                className="book-face book-face-back"
                onClick={spread === 1 ? () => handleFaceClick('prev') : undefined}
                {...hiddenFaceProps(spread !== 1)}
              >
                <div className="book-page-inner">
                  <div className="book-page-header">
                    <span className="book-page-kicker">Page 02 · Overview &amp; Highlights</span>
                    <span className="book-page-num-tag">02</span>
                  </div>

                  <div className="book-section-block">
                    <h4 className="book-block-heading">About This Build</h4>
                    <p className="book-body-copy">{project.description}</p>
                  </div>

                  {project.highlights && project.highlights.length > 0 && (
                    <div className="book-section-block">
                      <h4 className="book-block-heading">Key Highlights</h4>
                      <ul className="book-highlights-list">
                        {project.highlights.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="book-page-footer">
                    <span className="book-turn-hint">← Click page to turn back</span>
                    <span className="book-page-number">2</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Prev / Dots / Next + Monospace Counter */}
        <div className="project-book-pagination">
          <button
            type="button"
            className="project-book-nav-btn"
            onClick={turnPrev}
            disabled={spread === 0}
            aria-label="Previous spread"
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span>Prev</span>
          </button>
          <div className="project-book-dots" role="group" aria-label="Book spreads">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-current={spread === idx ? 'step' : undefined}
                aria-label={SPREAD_LABELS[idx]}
                className={`project-book-dot ${spread === idx ? 'is-active' : ''}`}
                onClick={() => setSpread(idx as 0 | 1 | 2)}
              />
            ))}
          </div>
          <button
            type="button"
            className="project-book-nav-btn"
            onClick={turnNext}
            disabled={spread === 2}
            aria-label="Next spread"
          >
            <span>Next</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
          <span className="project-book-counter">
            {String(spread + 1).padStart(2, '0')} / 03
          </span>
        </div>
      </div>
    </dialog>
  );
};
