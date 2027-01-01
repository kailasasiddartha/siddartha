import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Award, BookOpen, ExternalLink, Github, X } from 'lucide-react';
import { PROJECTS_DATA } from '../../config/portfolioData';
import { ProjectItem, SectionId } from '../../types';
import { PageRoute } from '../../routes/usePortfolioNavigation';
import { ProjectPreviewStage } from './ProjectPreviewStage';

const LazyProjectBookDialog = lazy(() =>
  import('./ProjectBookDialog').then((m) => ({ default: m.ProjectBookDialog }))
);

interface ProjectsPageProps {
  embedded?: boolean;
  focusedProjectId?: string | null;
  returnDestination?: SectionId | PageRoute | null;
  onClearFocusedProject?: () => void;
  onBackToHome: () => void;
  onDiscussProject?: (project: ProjectItem) => void;
}

const DESTINATION_LABELS: Record<SectionId | PageRoute, string> = {
  home: 'Home',
  about: 'About',
  education: 'Education',
  certifications: 'Certifications',
  experience: 'Experience',
  connect: 'Contact',
  projects: 'Projects',
  'experience-archive': 'Experience Archive',
  certificates: 'Certificates',
};

const COVER_MAP: Record<string, string> = {
  'earth-lens': '/projects/covers/earth-lens-cover.webp',
  healthgrid: '/projects/covers/healthgrid-cover.webp',
  'ghost-queue': '/projects/covers/ghost-queue-cover.webp',
  finteens: '/projects/covers/finteens-cover.webp',
  aavarta: '/projects/covers/aavarta-cover.webp',
  kavacha: '/projects/covers/kavacha-cover.webp',
};

interface FloatBody {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
}

const INITIAL_ANCHORS: Array<{ x: number; y: number; vx: number; vy: number; rot: number }> = [
  { x: 0.14, y: 0.22, vx: 0.24, vy: 0.18, rot: -2.5 },
  { x: 0.48, y: 0.14, vx: -0.2, vy: 0.22, rot: 2.0 },
  { x: 0.78, y: 0.2, vx: -0.26, vy: -0.16, rot: -1.8 },
  { x: 0.18, y: 0.68, vx: 0.22, vy: -0.2, rot: 2.4 },
  { x: 0.52, y: 0.74, vx: -0.18, vy: -0.24, rot: -2.1 },
  { x: 0.8, y: 0.66, vx: -0.22, vy: 0.18, rot: 1.6 },
];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  embedded = false,
  focusedProjectId,
  returnDestination,
  onClearFocusedProject,
  onBackToHome,
  onDiscussProject,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bodiesRef = useRef<FloatBody[]>([]);
  const hoveredIdRef = useRef<string | null>(null);
  const focusedIdRef = useRef<string | null>(null);
  const isOverlayOpenRef = useRef(false);
  const syncLoopRef = useRef<(() => void) | null>(null);
  const lastOpenedCardIdRef = useRef<string | null>(null);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [bookProject, setBookProject] = useState<ProjectItem | null>(null);
  const [isDriftPaused, setIsDriftPaused] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const autoReturnOnCloseRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setIsDriftPaused(e.matches);
    setIsDriftPaused(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    isOverlayOpenRef.current = Boolean(selectedProject || bookProject);
    syncLoopRef.current?.();
  }, [selectedProject, bookProject]);

  useEffect(() => {
    if (!focusedProjectId) return;
    const match = PROJECTS_DATA.find((p) => p.id === focusedProjectId);
    if (match) {
      autoReturnOnCloseRef.current = Boolean(returnDestination);
      setSelectedProject(match);
    }
  }, [focusedProjectId, returnDestination]);

  // Initialize & animate free-floating project cards inside the float layer (desktop + mobile)
  useEffect(() => {
    const stage = stageRef.current;
    const layer = layerRef.current;
    if (!stage || !layer) return;

    let stageW = Math.max(300, layer.clientWidth);
    let stageH = Math.max(380, layer.clientHeight);
    let isCompact = window.innerWidth <= 760;
    let cardW = isCompact ? Math.min(196, Math.max(152, Math.round(stageW * 0.44))) : 274;
    let cardH = isCompact ? 138 : 196;
    let isStageVisible = false;
    let isContentSkipped = false;
    let rafId = 0;
    let lastFrameTime = 0;

    const initBodies = () => {
      stageW = Math.max(300, layer.clientWidth);
      stageH = Math.max(380, layer.clientHeight);
      isCompact = window.innerWidth <= 760;
      cardW = isCompact ? Math.min(196, Math.max(152, Math.round(stageW * 0.44))) : 274;
      cardH = isCompact ? 138 : 196;
      const minY = 12;
      const padX = isCompact ? 10 : 18;
      const maxX = Math.max(padX + 12, stageW - cardW - padX);
      const maxY = Math.max(minY + 24, stageH - cardH - 16);

      if (isDriftPaused) {
        const cols = isCompact ? 2 : 3;
        const rows = Math.ceil(PROJECTS_DATA.length / cols);
        const colStep = cols > 1 ? (maxX - padX) / (cols - 1) : 0;
        const rowStep = rows > 1 ? (maxY - minY) / (rows - 1) : 0;
        bodiesRef.current = PROJECTS_DATA.map((proj, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          return {
            id: proj.id,
            x: Math.max(padX, Math.min(maxX, padX + col * colStep)),
            y: Math.max(minY, Math.min(maxY, minY + row * rowStep)),
            vx: 0,
            vy: 0,
            rot: 0,
          };
        });
        return;
      }

      bodiesRef.current = PROJECTS_DATA.map((proj, idx) => {
        const existing = bodiesRef.current.find((b) => b.id === proj.id);
        if (existing && (existing.vx !== 0 || existing.vy !== 0)) {
          return {
            ...existing,
            x: Math.min(Math.max(padX, existing.x), maxX),
            y: Math.min(Math.max(minY, existing.y), maxY),
          };
        }
        const anchor = INITIAL_ANCHORS[idx % INITIAL_ANCHORS.length];
        const speedScale = isCompact ? 0.78 : 1;
        return {
          id: proj.id,
          x: Math.max(padX, Math.min(maxX, padX + anchor.x * (maxX - padX))),
          y: Math.max(minY, Math.min(maxY, minY + anchor.y * Math.max(120, maxY - minY))),
          vx: anchor.vx * speedScale,
          vy: anchor.vy * speedScale,
          rot: anchor.rot,
        };
      });
    };

    const applyTransforms = () => {
      for (const body of bodiesRef.current) {
        const el = cardRefs.current[body.id];
        if (el) {
          el.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0) rotate(${body.rot}deg)`;
        }
      }
    };

    const shouldRunLoop = () =>
      !isDriftPaused &&
      !isOverlayOpenRef.current &&
      !document.hidden &&
      isStageVisible &&
      !isContentSkipped &&
      stageW >= 260;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameTime = 0;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!shouldRunLoop()) return;

      const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 1 / 60;
      lastFrameTime = now;
      const step = dt * 60;

      const minY = 12;
      const padX = isCompact ? 10 : 18;
      const maxX = Math.max(padX + 12, stageW - cardW - padX);
      const maxY = Math.max(minY + 24, stageH - cardH - 16);
      const maxSpeed = isCompact ? 0.34 : 0.45;
      const bodies = bodiesRef.current;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (hoveredIdRef.current === b.id || focusedIdRef.current === b.id) continue;

        b.x += b.vx * step;
        b.y += b.vy * step;

        if (b.x <= padX) {
          b.x = padX;
          b.vx = Math.abs(b.vx);
        } else if (b.x >= maxX) {
          b.x = maxX;
          b.vx = -Math.abs(b.vx);
        }

        if (b.y <= minY) {
          b.y = minY;
          b.vy = Math.abs(b.vy);
        } else if (b.y >= maxY) {
          b.y = maxY;
          b.vy = -Math.abs(b.vy);
        }

        // Gentle soft-body repulsion so floating cards stay readable and spread out
        for (let j = i + 1; j < bodies.length; j++) {
          const o = bodies[j];
          const dx = b.x - o.x;
          const dy = b.y - o.y;
          const minDistX = cardW * (isCompact ? 0.78 : 0.88);
          const minDistY = cardH * (isCompact ? 0.78 : 0.88);
          if (Math.abs(dx) < minDistX && Math.abs(dy) < minDistY) {
            const pushX = (dx >= 0 ? 1 : -1) * 0.036 * step;
            const pushY = (dy >= 0 ? 1 : -1) * 0.036 * step;
            b.vx = Math.max(-maxSpeed, Math.min(maxSpeed, b.vx + pushX));
            b.vy = Math.max(-maxSpeed, Math.min(maxSpeed, b.vy + pushY));
            o.vx = Math.max(-maxSpeed, Math.min(maxSpeed, o.vx - pushX));
            o.vy = Math.max(-maxSpeed, Math.min(maxSpeed, o.vy - pushY));
          }
        }
      }

      applyTransforms();
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (shouldRunLoop()) {
        if (!rafId) {
          lastFrameTime = 0;
          rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };
    syncLoopRef.current = syncLoop;

    initBodies();
    applyTransforms();

    const handleResize = () => {
      initBodies();
      applyTransforms();
      syncLoop();
    };

    const handleVisibilityChange = () => {
      syncLoop();
    };

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(layer);
    }

    let intersectionObserver: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isStageVisible = entry.isIntersecting;
          syncLoop();
        },
        { rootMargin: '150px' }
      );
      intersectionObserver.observe(stage);
    } else {
      isStageVisible = true;
    }

    const sectionEl = stage.closest('section') ?? stage;
    const handleContentVisibility = (event: Event) => {
      const skipped = (event as Event & { skipped?: boolean }).skipped;
      if (typeof skipped === 'boolean') {
        isContentSkipped = skipped;
        syncLoop();
      }
    };

    sectionEl.addEventListener('contentvisibilityautostatechange', handleContentVisibility);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize, { passive: true });

    syncLoop();

    return () => {
      syncLoopRef.current = null;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      sectionEl.removeEventListener('contentvisibilityautostatechange', handleContentVisibility);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
    };
  }, [isDriftPaused]);

  const handleCloseCaseStudy = useCallback(() => {
    const returnCardId = lastOpenedCardIdRef.current;
    setSelectedProject(null);
    onClearFocusedProject?.();
    if (autoReturnOnCloseRef.current) {
      autoReturnOnCloseRef.current = false;
      onBackToHome();
    } else if (returnCardId) {
      window.requestAnimationFrame(() => {
        cardRefs.current[returnCardId]?.focus({ preventScroll: true });
      });
    }
  }, [onBackToHome, onClearFocusedProject]);

  useEffect(() => {
    if (!selectedProject || bookProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseCaseStudy();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, bookProject, handleCloseCaseStudy]);

  const selectedIndex = selectedProject
    ? PROJECTS_DATA.findIndex((p) => p.id === selectedProject.id)
    : -1;
  const bookIndex = bookProject
    ? PROJECTS_DATA.findIndex((p) => p.id === bookProject.id)
    : 0;

  const canvasNode = (
    <>
      {/* Main White/Cream Spatial Canvas */}
      <div ref={stageRef} className="projects-spatial-canvas">
        <div className="projects-canvas-header">
          <div>
            <p className="projects-canvas-kicker">03 / projects &amp; shipped builds</p>
            <h2 className="projects-canvas-title">PROJECTS</h2>
          </div>
          <div className="projects-canvas-hint" aria-hidden="true">
            <span className="hint-desktop">CLICK ANY FLOATING PROJECT TO INSPECT</span>
            <span className="hint-touch">TAP ANY PROJECT TO INSPECT</span>
          </div>
        </div>

        {/* Free-Floating Project Mini-Cards */}
        <div ref={layerRef} className="projects-float-layer">
          {PROJECTS_DATA.map((project) => {
            const globalIdx = PROJECTS_DATA.findIndex((p) => p.id === project.id);
            const numLabel = String(globalIdx + 1).padStart(2, '0');
            const thumb = project.previewImage ?? COVER_MAP[project.id];
            const isSelected = selectedProject?.id === project.id;

            return (
              <button
                key={project.id}
                ref={(el) => {
                  cardRefs.current[project.id] = el;
                }}
                type="button"
                onMouseEnter={() => {
                  hoveredIdRef.current = project.id;
                }}
                onMouseLeave={() => {
                  if (hoveredIdRef.current === project.id) hoveredIdRef.current = null;
                }}
                onFocus={() => {
                  focusedIdRef.current = project.id;
                }}
                onBlur={() => {
                  if (focusedIdRef.current === project.id) focusedIdRef.current = null;
                }}
                onClick={() => {
                  lastOpenedCardIdRef.current = project.id;
                  setSelectedProject(project);
                }}
                className={`floating-project-card ${isSelected ? 'is-selected' : ''}`}
              >
                <div className="floating-card-thumb">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={`${project.title} thumbnail`}
                      width={project.previewImage ? 1024 : 832}
                      height={project.previewImage ? 640 : 1248}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </div>
                <div className="floating-card-meta">
                  <div className="floating-card-title">
                    <span>{numLabel}</span> | {project.title}
                  </div>
                  <div className="floating-card-sub">{project.category}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Pop-Open Active Case Study Card */}
        {selectedProject && (
          <div
            className="projects-case-study-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleCloseCaseStudy();
            }}
          >
            <article
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-title"
              className="projects-case-study-card"
            >
              <div className="case-study-topbar">
                <span className="case-study-kicker">
                  polishing case studies &amp; live builds · active breakdown
                </span>

                <div className="case-study-top-right">
                  <span className="case-study-badge">
                    {selectedProject.liveUrl
                      ? 'ACTIVE CASE STUDY · LIVE BUILD'
                      : 'ACTIVE CASE STUDY · PROTOTYPE'}
                  </span>
                  <button
                    type="button"
                    className="case-study-close-btn"
                    onClick={handleCloseCaseStudy}
                    aria-label="Close case study"
                    autoFocus
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="case-study-body">
                <div className="case-study-left">
                  <div className="case-study-title-row">
                    <span className="case-study-num">
                      {String(selectedIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="case-study-sep">|</span>
                    <h2 id="case-study-title" className="case-study-title">
                      {selectedProject.title.toUpperCase()}
                    </h2>
                  </div>
                  <div className="case-study-cat">
                    {selectedProject.category.toUpperCase()}
                  </div>

                  <p className="case-study-desc">{selectedProject.description}</p>

                  {selectedProject.highlights && selectedProject.highlights.length > 0 && (
                    <div className="case-study-breakthroughs">
                      <strong>Key Breakthroughs:</strong>
                      <ul className="case-study-highlights-list">
                        {selectedProject.highlights.map((hl) => (
                          <li key={hl}>{hl}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="case-study-tags">
                    {selectedProject.tags.map((tag) => (
                      <span key={tag} className="case-study-tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {selectedProject.event && (
                    <div className="case-study-award">
                      <Award size={14} color="#B45309" aria-hidden="true" />
                      <span>{selectedProject.event}</span>
                    </div>
                  )}

                  <div className="case-study-actions">
                    <button
                      type="button"
                      className="case-study-btn-outline"
                      onClick={() => {
                        const target = selectedProject;
                        setSelectedProject(null);
                        onClearFocusedProject?.();
                        setBookProject(target);
                      }}
                    >
                      <BookOpen size={14} aria-hidden="true" />
                      <span>Open Book</span>
                    </button>

                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="case-study-btn-primary"
                      >
                        <span>Launch Live Build</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    )}

                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="case-study-btn-outline"
                      >
                        <Github size={14} aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    )}

                    {onDiscussProject && (
                      <button
                        type="button"
                        className="case-study-btn-outline"
                        onClick={() => {
                          handleCloseCaseStudy();
                          onDiscussProject(selectedProject);
                        }}
                      >
                        <span>Discuss</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="case-study-right">
                  {selectedProject.previewImage ? (
                    <img
                      src={selectedProject.previewImage}
                      alt={`${selectedProject.title} web preview`}
                      width={1024}
                      height={640}
                      className="case-study-web-shot"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <ProjectPreviewStage
                      projectId={selectedProject.id}
                      variant="dialog"
                      isActive={true}
                    />
                  )}
                </div>
              </div>
            </article>
          </div>
        )}
      </div>

      {bookProject && (
        <Suspense fallback={null}>
          <LazyProjectBookDialog
            project={bookProject}
            projectIndex={bookIndex >= 0 ? bookIndex : 0}
            coverImage={COVER_MAP[bookProject.id] ?? null}
            onClose={() => setBookProject(null)}
          />
        </Suspense>
      )}
    </>
  );

  if (embedded) {
    return (
      <section
        id="projects"
        className="portfolio-section projects-embedded-section"
        aria-label="Interactive Projects Canvas"
      >
        <div className="section-container" style={{ maxWidth: '1260px' }}>
          {canvasNode}
        </div>
      </section>
    );
  }

  return (
    <div className="projects-canvas-page">
      <div className="projects-canvas-topbar">
        <button
          type="button"
          onClick={onBackToHome}
          className="projects-canvas-back-btn"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>
            {returnDestination
              ? `Back to ${DESTINATION_LABELS[returnDestination]}`
              : 'Back to Portfolio'}
          </span>
        </button>
      </div>

      {canvasNode}
    </div>
  );
};

export default ProjectsPage;
