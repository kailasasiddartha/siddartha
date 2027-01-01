import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS_DATA } from '../../config/portfolioData';
import { ProjectItem } from '../../types';

const LazyProjectBookDialog = lazy(() =>
  import('../projects/ProjectBookDialog').then((m) => ({ default: m.ProjectBookDialog }))
);

interface ProjectsShelfSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

interface SpineVisualMeta {
  bg: string;
  fg: string;
  badgeBg: string;
  badgeFg: string;
  shortAuthor: string;
  height: number;
  width: number;
  coverImage: string;
}

const SPINE_META: Record<string, SpineVisualMeta> = {
  'earth-lens': {
    bg: '#18181B',
    fg: '#FAFAF9',
    badgeBg: '#FF4D1A',
    badgeFg: '#FFFFFF',
    shortAuthor: 'Gemini',
    height: 252,
    width: 48,
    coverImage: '/projects/covers/earth-lens-cover.webp',
  },
  healthgrid: {
    bg: '#B91C1C',
    fg: '#FFFDF9',
    badgeBg: '#111111',
    badgeFg: '#FFFFFF',
    shortAuthor: 'SCM',
    height: 266,
    width: 54,
    coverImage: '/projects/covers/healthgrid-cover.webp',
  },
  'ghost-queue': {
    bg: '#0F172A',
    fg: '#F8FAFC',
    badgeBg: '#38BDF8',
    badgeFg: '#0F172A',
    shortAuthor: 'Firestore',
    height: 244,
    width: 46,
    coverImage: '/projects/covers/ghost-queue-cover.webp',
  },
  finteens: {
    bg: '#EAB308',
    fg: '#111111',
    badgeBg: '#111111',
    badgeFg: '#FEF08A',
    shortAuthor: 'EdTech',
    height: 234,
    width: 44,
    coverImage: '/projects/covers/finteens-cover.webp',
  },
  aavarta: {
    bg: '#1D4ED8',
    fg: '#EFF6FF',
    badgeBg: '#0F172A',
    badgeFg: '#93C5FD',
    shortAuthor: 'WebGL2',
    height: 260,
    width: 50,
    coverImage: '/projects/covers/aavarta-cover.webp',
  },
  kavacha: {
    bg: '#14532D',
    fg: '#ECFDF5',
    badgeBg: '#052E16',
    badgeFg: '#86EFAC',
    shortAuthor: 'Linux',
    height: 248,
    width: 48,
    coverImage: '/projects/covers/kavacha-cover.webp',
  },
};

const FALLBACK_META: SpineVisualMeta = {
  bg: '#27272A',
  fg: '#FAFAFA',
  badgeBg: '#FF4D1A',
  badgeFg: '#FFFFFF',
  shortAuthor: 'Build',
  height: 246,
  width: 46,
  coverImage: '/projects/covers/earth-lens-cover.webp',
};

function formatIndex(idx: number): string {
  return String(idx + 1).padStart(2, '0');
}

export const ProjectsShelfSection: React.FC<ProjectsShelfSectionProps> = ({
  onOpenProjects,
}) => {
  const shelfRef = useRef<HTMLDivElement>(null);
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [bookModalIndex, setBookModalIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!openProjectId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenProjectId(null);
      }
    };
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (shelfRef.current && !shelfRef.current.contains(e.target as Node)) {
        setOpenProjectId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [openProjectId]);

  const activeProject = PROJECTS_DATA[activeIndex] ?? PROJECTS_DATA[0];
  const modalProject =
    bookModalIndex !== null ? (PROJECTS_DATA[bookModalIndex] ?? null) : null;
  const modalCover = modalProject
    ? (SPINE_META[modalProject.id]?.coverImage ?? FALLBACK_META.coverImage)
    : null;

  const handleActivate = (index: number, projectId: string) => {
    setActiveIndex(index);
    setOpenProjectId(projectId);
  };

  const handleSpineClick = (index: number, project: ProjectItem) => {
    setActiveIndex(index);
    if (openProjectId === project.id) {
      setBookModalIndex(index);
    } else {
      setOpenProjectId(project.id);
    }
  };

  return (
    <section
      id="projects-shelf"
      className="portfolio-section section-atmo-green"
      aria-label="Project Shelf"
    >
      <div className="section-container">
        <div className="section-inner projects-shelf-card">
          <div className="projects-shelf-header">
            <div>
              <p className="projects-shelf-kicker">
                projects &amp; prototypes that shaped how i build
              </p>
              <h2 className="projects-shelf-title">THE PROJECT SHELF</h2>
            </div>

            <div className="projects-shelf-hint">
              <span className="hint-desktop">HOVER TO FLIP COVER · CLICK TO OPEN BOOK</span>
              <span className="hint-touch">TAP TO FLIP COVER · TAP AGAIN TO OPEN</span>
            </div>
          </div>

          <div
            ref={shelfRef}
            className="projects-shelf-stage"
            onMouseLeave={() => setOpenProjectId(null)}
          >
            <div className="projects-shelf-row" role="list">
              {PROJECTS_DATA.map((project, idx) => {
                const meta = SPINE_META[project.id] ?? FALLBACK_META;
                const isOpen = openProjectId === project.id;
                const numLabel = formatIndex(idx);

                return (
                  <div
                    key={project.id}
                    role="listitem"
                    className={`shelf-book-slot ${isOpen ? 'is-open' : ''}`}
                    style={
                      {
                        '--spine-w': `${meta.width}px`,
                        '--book-h': `${meta.height}px`,
                        '--spine-bg': meta.bg,
                        '--spine-fg': meta.fg,
                        '--badge-bg': meta.badgeBg,
                        '--badge-fg': meta.badgeFg,
                      } as React.CSSProperties
                    }
                    onMouseEnter={() => handleActivate(idx, project.id)}
                  >
                    <button
                      type="button"
                      className="shelf-book-trigger"
                      aria-expanded={isOpen}
                      aria-label={`${numLabel} ${project.title} — ${isOpen ? 'Open project book' : 'Flip cover'}`}
                      onFocus={() => handleActivate(idx, project.id)}
                      onClick={() => handleSpineClick(idx, project)}
                    >
                      {/* Spine face (visible when closed) */}
                      <span className="shelf-book-spine" aria-hidden={isOpen}>
                        <span className="shelf-spine-num">{numLabel}</span>
                        <span className="shelf-spine-title">{project.title}</span>
                        <span className="shelf-spine-author">{meta.shortAuthor}</span>
                      </span>

                      {/* Front cover face (flips/expands open on hover/tap) */}
                      <span className="shelf-book-cover" aria-hidden={!isOpen}>
                        <span className="shelf-cover-media">
                          <img
                            src={meta.coverImage}
                            alt={`${project.title} book cover`}
                            width={832}
                            height={1248}
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="shelf-cover-overlay">
                            <span className="shelf-cover-index">{numLabel}</span>
                            <span className="shelf-cover-name">{project.title}</span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="projects-shelf-plank" aria-hidden="true" />
          </div>

          {activeProject && (
            <div className="projects-shelf-caption" aria-live="polite">
              <div className="projects-shelf-caption-main">
                <span className="projects-shelf-caption-num">
                  {formatIndex(activeIndex)}
                </span>
                <span className="projects-shelf-caption-cat">
                  {activeProject.category.toUpperCase()}
                </span>
                <span className="projects-shelf-caption-title">
                  {activeProject.title}
                </span>
                <span className="projects-shelf-caption-sub">
                  — {activeProject.tagline}
                </span>
              </div>

              <div className="projects-shelf-caption-actions">
                <button
                  type="button"
                  className="projects-shelf-action-btn"
                  onClick={() => setBookModalIndex(activeIndex)}
                >
                  <span>Open Book</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
                {onOpenProjects && (
                  <button
                    type="button"
                    className="projects-shelf-action-link"
                    onClick={() => onOpenProjects()}
                  >
                    <span>All ({PROJECTS_DATA.length})</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {modalProject && (
        <Suspense fallback={null}>
          <LazyProjectBookDialog
            project={modalProject}
            projectIndex={bookModalIndex ?? 0}
            coverImage={modalCover}
            onClose={() => setBookModalIndex(null)}
            onOpenFullShowcase={onOpenProjects}
          />
        </Suspense>
      )}
    </section>
  );
};

export default ProjectsShelfSection;
