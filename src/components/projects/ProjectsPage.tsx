import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { PROJECTS_DATA } from '../../config/portfolioData';
import { ProjectItem, SectionId } from '../../types';
import { PageRoute } from '../../routes/usePortfolioNavigation';
import { SwarmRebuildOverlay, SwarmStage } from './SwarmRebuildOverlay';
import { ProjectDetailDialog } from './ProjectDetailDialog';
import { ProjectPreviewStage } from './ProjectPreviewStage';

interface ProjectsPageProps {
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

type FilterCategory = 'All' | 'AI & Data' | 'Web Apps' | '3D & Systems';

function getTimeAwarePreviewImage(project: ProjectItem, hour: number): string | undefined {
  if (project.previewImagesByTime) {
    if (hour >= 5 && hour < 12) return project.previewImagesByTime.morning;
    if (hour >= 12 && hour < 17) return project.previewImagesByTime.afternoon;
    return project.previewImagesByTime.evening;
  }
  return project.previewImage;
}

const FILTER_OPTIONS: FilterCategory[] = ['All', 'AI & Data', 'Web Apps', '3D & Systems'];

function matchesFilter(project: ProjectItem, filter: FilterCategory): boolean {
  if (filter === 'All') return true;
  if (filter === 'AI & Data') {
    return project.category.includes('AI') || project.category.includes('Data');
  }
  if (filter === 'Web Apps') {
    return project.category.includes('Web');
  }
  return project.category.includes('3D') || project.category.includes('Systems');
}

const STAGE_ORDER: Record<SwarmStage, number> = {
  box: 1,
  content: 2,
  tags: 3,
  links: 4,
};

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  focusedProjectId,
  returnDestination,
  onClearFocusedProject,
  onBackToHome,
  onDiscussProject,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRebuilding, setIsRebuilding] = useState(true);
  const [stageMap, setStageMap] = useState<Record<number, number>>({});
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const autoReturnOnCloseRef = useRef(false);

  useEffect(() => {
    if (!focusedProjectId) return;
    const match = PROJECTS_DATA.find((p) => p.id === focusedProjectId);
    if (match) {
      autoReturnOnCloseRef.current = Boolean(returnDestination);
      setActiveFilter('All');
      setActivePreviewId(match.id);
      setSelectedProject(match);
      setIsRebuilding(false);
      const full: Record<number, number> = {};
      for (let i = 0; i <= PROJECTS_DATA.length; i++) full[i] = 4;
      setStageMap(full);
    }
  }, [focusedProjectId, returnDestination]);

  const filteredProjects = useMemo(
    () => PROJECTS_DATA.filter((project) => matchesFilter(project, activeFilter)),
    [activeFilter]
  );

  const handleAdvanceStage = useCallback((targetIdx: number, stage: SwarmStage) => {
    const rank = STAGE_ORDER[stage];
    setStageMap((prev) => {
      if ((prev[targetIdx] ?? 0) >= rank) return prev;
      return { ...prev, [targetIdx]: rank };
    });
  }, []);

  const handleSwarmComplete = useCallback(() => {
    setIsRebuilding(false);
    const full: Record<number, number> = {};
    for (let i = 0; i <= PROJECTS_DATA.length; i++) full[i] = 4;
    setStageMap(full);
  }, []);

  const handleSelectFilter = (filter: FilterCategory) => {
    setActiveFilter(filter);
    setActivePreviewId((prev) => {
      if (!prev) return null;
      const keepsActive = PROJECTS_DATA.some((p) => p.id === prev && matchesFilter(p, filter));
      return keepsActive ? prev : null;
    });
    if (isRebuilding) {
      handleSwarmComplete();
    }
  };

  const openProjectDialog = useCallback((project: ProjectItem) => {
    autoReturnOnCloseRef.current = false;
    setSelectedProject(project);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setSelectedProject(null);
    onClearFocusedProject?.();
    if (autoReturnOnCloseRef.current) {
      autoReturnOnCloseRef.current = false;
      onBackToHome();
    }
  }, [onBackToHome, onClearFocusedProject]);

  const hasStage = (idx: number, stage: SwarmStage) =>
    !isRebuilding || (stageMap[idx] ?? 0) >= STAGE_ORDER[stage];

  return (
    <div
      className="projects-page-wrapper portfolio-section"
      style={{
        alignItems: 'flex-start',
        color: 'var(--text-primary)',
        zIndex: 20,
      }}
    >
      <div className="section-container">
        <div
          ref={containerRef}
          className="section-inner"
          style={{ position: 'relative' }}
        >
          {isRebuilding && (
            <SwarmRebuildOverlay
              containerRef={containerRef}
              totalCards={PROJECTS_DATA.length}
              onAdvanceStage={handleAdvanceStage}
              onComplete={handleSwarmComplete}
            />
          )}

          {/* Top Bar */}
          <div className="projects-topbar">
            <button
              type="button"
              onClick={onBackToHome}
              className="projects-back-btn"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>
                {returnDestination ? `Back to ${DESTINATION_LABELS[returnDestination]}` : 'Back to Home'}
              </span>
            </button>
          </div>

          {/* Page Hero */}
          <div
            data-swarm-box="0"
            className={`swarm-target ${hasStage(0, 'box') ? 'swarm-built' : 'swarm-wireframe'}`}
          >
            <div className="section-pill">
              <span
                aria-hidden="true"
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                }}
              />
              <span>Engineered Products & Experiments</span>
            </div>

            <h1 className="section-heading">
              Selected Works & <span className="gradient-text">Systems Architecture</span>.
            </h1>

            <p className="section-lead" style={{ marginBottom: '28px' }}>
              A curated showcase of verified technical systems, distributed engines, spatial tools, and interactive applications developed by Siddartha Kailasa.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="projects-filter-bar" role="group" aria-label="Filter projects by domain">
            {FILTER_OPTIONS.map((filter) => {
              const count = PROJECTS_DATA.filter((p) => matchesFilter(p, filter)).length;
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => handleSelectFilter(filter)}
                  className={`projects-filter-pill ${isSelected ? 'active' : ''}`}
                  aria-pressed={isSelected}
                >
                  <span>{filter}</span>
                  <span className="projects-filter-count">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Alternating Showcase Rows: Live App Photo + Clickable Info */}
          <div className="projects-showcase-list">
            {filteredProjects.map((project, idx) => {
              const contentBuilt = hasStage(idx + 1, 'content');
              const isCardLive = contentBuilt && activePreviewId === project.id && !selectedProject;
              const isReversed = idx % 2 === 1;
              const frameHost = project.liveUrl
                ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
                : `github.com/kailasasiddartha/${project.id}`;
              const previewSrc = getTimeAwarePreviewImage(project, new Date().getHours());

              return (
                <article
                  key={project.id}
                  data-swarm-box={activeFilter === 'All' ? idx + 1 : undefined}
                  className={`swarm-target project-card project-showcase-row spotlight-surface ${
                    isReversed ? 'is-reversed' : ''
                  } ${focusedProjectId === project.id ? 'project-card-highlighted' : ''} ${
                    hasStage(idx + 1, 'box') ? 'swarm-built' : 'swarm-wireframe'
                  }`}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'touch' && contentBuilt) {
                      setActivePreviewId(project.id);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType !== 'touch') {
                      setActivePreviewId((prev) => (prev === project.id ? null : prev));
                    }
                  }}
                  onFocusCapture={() => {
                    if (contentBuilt) {
                      setActivePreviewId(project.id);
                    }
                  }}
                  onBlurCapture={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setActivePreviewId((prev) => (prev === project.id ? null : prev));
                    }
                  }}
                >
                  {/* Visual Showcase Side: Live Web App Photo or Interactive Stage */}
                  <div
                    data-swarm-part="content"
                    className={`swarm-part project-visual-col ${
                      contentBuilt ? 'swarm-part-visible' : 'swarm-part-hidden'
                    }`}
                  >
                    <div className="project-browser-frame">
                      <div className="project-browser-bar">
                        <div className="project-browser-dots" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </div>
                        <span className="project-browser-url">{frameHost}</span>
                        <span className="project-browser-badge">
                          {previewSrc ? 'Live App' : 'Interactive'}
                        </span>
                      </div>

                      {previewSrc ? (
                        project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="project-visual-shot-btn"
                            aria-label={`Open live site for ${project.title}`}
                          >
                            <img
                              src={previewSrc}
                              alt={`${project.title} live web application screenshot`}
                              loading="lazy"
                              className="project-visual-img"
                            />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openProjectDialog(project)}
                            className="project-visual-shot-btn"
                            aria-label={`Open complete details for ${project.title}`}
                          >
                            <img
                              src={previewSrc}
                              alt={`${project.title} live web application screenshot`}
                              loading="lazy"
                              className="project-visual-img"
                            />
                          </button>
                        )
                      ) : (
                        <div className="project-visual-interactive-wrap">
                          <ProjectPreviewStage
                            projectId={project.id}
                            variant="compact"
                            isActive={isCardLive}
                            onActivate={() => {
                              if (contentBuilt) {
                                setActivePreviewId(project.id);
                              }
                            }}
                            onToggleActive={() => {
                              if (!contentBuilt) return;
                              setActivePreviewId((prev) => (prev === project.id ? null : project.id));
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Info Side: Clicking anywhere on info opens complete details */}
                  <div className="project-info-col">
                    <div
                      className={`swarm-part project-info-main ${
                        contentBuilt ? 'swarm-part-visible' : 'swarm-part-hidden'
                      }`}
                    >
                      <div className="project-info-meta-row">
                        <span className="project-info-category">{project.category}</span>
                        <span className="project-info-status">{project.status}</span>
                      </div>

                      <h2 className="project-card-title">
                        <button
                          type="button"
                          onClick={() => openProjectDialog(project)}
                          className="project-info-card-trigger"
                        >
                          {project.title}
                        </button>
                      </h2>

                      {project.event && <div className="project-info-event">{project.event}</div>}

                      <p className="project-card-tagline">{project.tagline}</p>

                      <p className="project-showcase-desc">{project.description}</p>
                    </div>

                    <div
                      data-swarm-part="tags"
                      className={`swarm-part project-showcase-tags ${
                        hasStage(idx + 1, 'tags') ? 'swarm-part-visible' : 'swarm-part-hidden'
                      }`}
                    >
                      {project.tags.map((tag) => (
                        <span key={tag} className="project-showcase-tag">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div
                      data-swarm-part="links"
                      className={`swarm-part project-showcase-actions ${
                        hasStage(idx + 1, 'links') ? 'swarm-part-visible' : 'swarm-part-hidden'
                      }`}
                    >
                      <div className="project-showcase-ext-links">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="project-btn-secondary"
                          >
                            <Github size={15} aria-hidden="true" />
                            <span>Repository</span>
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} Live Site`}
                            className="project-btn-primary"
                          >
                            <ExternalLink size={15} aria-hidden="true" />
                            <span>Live Site</span>
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openProjectDialog(project)}
                        className="project-showcase-detail-hint"
                        aria-label={`Complete details for ${project.title}`}
                      >
                        <span>Complete Details</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <ProjectDetailDialog
        project={selectedProject}
        onClose={handleCloseDialog}
        onDiscussProject={
          onDiscussProject
            ? (project) => {
                autoReturnOnCloseRef.current = false;
                setSelectedProject(null);
                onClearFocusedProject?.();
                onDiscussProject(project);
              }
            : undefined
        }
      />
    </div>
  );
};

export default ProjectsPage;
