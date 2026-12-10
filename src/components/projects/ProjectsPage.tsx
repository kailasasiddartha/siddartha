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
  experience: 'Experience',
  connect: 'Contact',
  projects: 'Projects',
  'experience-archive': 'Experience',
  certificates: 'Certificates',
};

type FilterCategory = 'All' | 'AI & Data' | 'Web Apps' | '3D & Systems';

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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!focusedProjectId) return;
    const match = PROJECTS_DATA.find((p) => p.id === focusedProjectId);
    if (match) {
      setActiveFilter('All');
      setActivePreviewId(match.id);
      setSelectedProject(match);
      setIsRebuilding(false);
      const full: Record<number, number> = {};
      for (let i = 0; i <= PROJECTS_DATA.length; i++) full[i] = 4;
      setStageMap(full);
    }
  }, [focusedProjectId]);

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

  const handleCloseDialog = useCallback(() => {
    setSelectedProject(null);
    onClearFocusedProject?.();
  }, [onClearFocusedProject]);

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

          {/* Projects Grid */}
          <div className="projects-grid">
            {filteredProjects.map((project, idx) => {
              const contentBuilt = hasStage(idx + 1, 'content');
              const isCardLive = contentBuilt && activePreviewId === project.id && !selectedProject;
              return (
                <article
                  key={project.id}
                  data-swarm-box={activeFilter === 'All' ? idx + 1 : undefined}
                  className={`responsive-card swarm-target project-card spotlight-surface ${
                    focusedProjectId === project.id ? 'project-card-highlighted' : ''
                  } ${hasStage(idx + 1, 'box') ? 'swarm-built' : 'swarm-wireframe'}`}
                  style={{
                    background: 'var(--bg-card)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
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
                  <div className="project-card-body">
                    <div
                      data-swarm-part="content"
                      className={`swarm-part project-card-content ${
                        contentBuilt ? 'swarm-part-visible' : 'swarm-part-hidden'
                      }`}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          marginBottom: '14px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: 'var(--color-green)',
                          }}
                        >
                          {project.category}
                        </span>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--bg-pill)',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {project.status}
                        </span>
                      </div>

                      <h2 className="project-card-title">{project.title}</h2>

                      <p className="project-card-tagline">{project.tagline}</p>

                      <p className="project-card-desc">{project.description}</p>

                      <div className="project-caseback-slot">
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
                    </div>

                    {/* Tech Badges */}
                    <div
                      data-swarm-part="tags"
                      className={`swarm-part ${
                        hasStage(idx + 1, 'tags') ? 'swarm-part-visible' : 'swarm-part-hidden'
                      }`}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px',
                        marginBottom: '20px',
                      }}
                    >
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            padding: '4px 10px',
                            background: 'var(--bg-pill)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div
                    data-swarm-part="links"
                    className={`swarm-part ${
                      hasStage(idx + 1, 'links') ? 'swarm-part-visible' : 'swarm-part-hidden'
                    }`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '10px',
                      paddingTop: '18px',
                      borderTop: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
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
                      onClick={() => setSelectedProject(project)}
                      className="project-btn-case"
                      aria-label={`View case study for ${project.title}`}
                    >
                      <span>Case Study</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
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
