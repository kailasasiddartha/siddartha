import React, { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ACHIEVEMENTS_DATA, CERTIFICATES_DATA } from '../../config/portfolioData';
import { AchievementItem, ExperienceFilter } from '../../types';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Calendar,
  FileText,
  Trophy,
  Users,
} from 'lucide-react';

interface ExperienceSectionProps {
  mode?: 'preview' | 'full';
  flippedId?: string | null;
  onFlippedIdChange?: (id: string | null) => void;
  activeFilter?: ExperienceFilter;
  onActiveFilterChange?: (filter: ExperienceFilter) => void;
  onOpenProjects?: (projectId?: string) => void;
  onOpenAllExperience?: () => void;
  onBack?: () => void;
}

const FILTER_OPTIONS: Array<{ id: ExperienceFilter; label: string }> = [
  { id: 'All', label: 'All Milestones' },
  { id: 'Hackathons', label: 'Hackathons' },
  { id: 'Community & Organizing', label: 'Community' },
  { id: 'Technical Program', label: 'Programs' },
];

function matchesExperienceFilter(item: AchievementItem, filter: ExperienceFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Hackathons') {
    return item.category === 'Competition Award' || item.category === 'Hackathon Build';
  }
  return item.category === filter;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  mode = 'preview',
  flippedId: controlledFlippedId,
  onFlippedIdChange,
  activeFilter: controlledActiveFilter,
  onActiveFilterChange,
  onOpenProjects,
  onOpenAllExperience,
  onBack,
}) => {
  const isFullPage = mode === 'full';
  const [localActiveFilter, setLocalActiveFilter] = useState<ExperienceFilter>('All');
  const [localFlippedId, setLocalFlippedId] = useState<string | null>(null);
  const activeFilter = controlledActiveFilter ?? localActiveFilter;
  const flippedId = controlledFlippedId !== undefined ? controlledFlippedId : localFlippedId;

  const setActiveFilter = (filter: ExperienceFilter) => {
    if (onActiveFilterChange) {
      onActiveFilterChange(filter);
    } else {
      setLocalActiveFilter(filter);
    }
  };

  const setFlippedId = (next: string | null | ((prev: string | null) => string | null)) => {
    const resolved = typeof next === 'function' ? next(flippedId) : next;
    if (onFlippedIdChange) {
      onFlippedIdChange(resolved);
    } else {
      setLocalFlippedId(resolved);
    }
  };
  const frontButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const backButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filteredItems = useMemo(() => {
    if (!isFullPage) {
      return ACHIEVEMENTS_DATA.filter((item) => item.isFeatured).slice(0, 4);
    }
    return ACHIEVEMENTS_DATA.filter((item) => matchesExperienceFilter(item, activeFilter));
  }, [activeFilter, isFullPage]);

  const handleFilterChange = (filter: ExperienceFilter) => {
    const applyFilter = () => {
      setActiveFilter(filter);
      setFlippedId((prev) => {
        if (!prev || filter === 'All') return prev;
        const stillVisible = ACHIEVEMENTS_DATA.some(
          (item) => item.id === prev && matchesExperienceFilter(item, filter)
        );
        return stillVisible ? prev : null;
      });
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startVT = (document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }).startViewTransition;

    if (startVT && !reduced) {
      const t = startVT.call(document, () => {
        flushSync(applyFilter);
      });
      t.finished.catch(() => {});
    } else {
      applyFilter();
    }
  };

  const toggleFlip = (id: string, sourceFace: 'front' | 'back') => {
    const nextFlipped = flippedId !== id;
    const sourceBtn =
      sourceFace === 'front' ? frontButtonRefs.current[id] : backButtonRefs.current[id];
    const shouldMoveFocus = Boolean(sourceBtn && document.activeElement === sourceBtn);

    setFlippedId(nextFlipped ? id : null);

    if (shouldMoveFocus) {
      window.requestAnimationFrame(() => {
        const targetBtn = nextFlipped ? backButtonRefs.current[id] : frontButtonRefs.current[id];
        targetBtn?.focus({ preventScroll: true });
      });
    }
  };

  const honorCount = useMemo(
    () => ACHIEVEMENTS_DATA.filter((item) => item.category === 'Competition Award').length,
    []
  );
  const buildCount = useMemo(
    () => ACHIEVEMENTS_DATA.filter((item) => item.category === 'Hackathon Build').length,
    []
  );
  const communityCount = useMemo(
    () =>
      ACHIEVEMENTS_DATA.filter(
        (item) =>
          item.category === 'Community & Organizing' || item.category === 'Technical Program'
      ).length,
    []
  );

  return (
    <section
      id={isFullPage ? undefined : 'experience'}
      className={`${isFullPage ? 'projects-page-wrapper ' : ''}portfolio-section section-atmo-red`}
      style={isFullPage ? { alignItems: 'flex-start', color: 'var(--text-primary)', zIndex: 20 } : undefined}
    >
      <div className="section-container">
        <div className="section-inner">
          {isFullPage && onBack && (
            <div className="projects-topbar">
              <button type="button" onClick={onBack} className="projects-back-btn">
                <ArrowLeft size={18} aria-hidden="true" />
                <span>Back to Experience</span>
              </button>
            </div>
          )}

          <div className="section-pill">
            <span
              aria-hidden="true"
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-red)',
              }}
            />
            {isFullPage ? 'Full Field Reports Archive' : '03 / Experience & Achievements'}
          </div>

          {isFullPage ? (
            <h1 className="section-heading">
              Hackathons, Community Organizing &amp; <span style={{ color: 'var(--color-red)' }}>Field Reports</span>.
            </h1>
          ) : (
            <h2 className="section-heading">
              Hackathons, Community Organizing &amp; <span style={{ color: 'var(--color-red)' }}>Field Reports</span>.
            </h2>
          )}

          <p className="section-lead" style={{ marginBottom: '22px' }}>
            {isFullPage
              ? 'All 10 hackathons, community operations, and developer workshops—click 01/02 Report ↗ on any card to flip vertically.'
              : 'Highlighted awards and community leadership—click 01/02 Report ↗ to flip any card, or open the full archive.'}
          </p>

          {/* Compact Telemetry Summary Strip */}
          <div className="experience-summary-strip" aria-label="Experience highlights summary">
            <div className="experience-summary-stat">
              <strong>{honorCount}</strong>
              <span>Competition Honors</span>
            </div>
            <div className="experience-summary-stat">
              <strong>{buildCount}</strong>
              <span>Hackathon Builds</span>
            </div>
            <div className="experience-summary-stat">
              <strong>{communityCount}</strong>
              <span>Community &amp; Workshops</span>
            </div>
            <div className="experience-summary-stat">
              <strong>{CERTIFICATES_DATA.length}</strong>
              <span>Verified Certificates</span>
            </div>
          </div>

          {isFullPage ? (
            <div className="experience-filter-bar" role="group" aria-label="Filter experience milestones">
              {FILTER_OPTIONS.map((opt) => {
                const count = ACHIEVEMENTS_DATA.filter((item) =>
                  matchesExperienceFilter(item, opt.id)
                ).length;
                const isSelected = activeFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleFilterChange(opt.id)}
                    className={`experience-filter-pill ${isSelected ? 'active' : ''}`}
                  >
                    <span>{opt.label}</span>
                    <span className="experience-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            onOpenAllExperience && (
              <div className="section-archive-cta-row">
                <button
                  type="button"
                  onClick={onOpenAllExperience}
                  className="section-archive-btn section-archive-btn--red"
                >
                  <span>View All Milestones &amp; Field Reports ({ACHIEVEMENTS_DATA.length})</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </div>
            )
          )}

          {/* Uniform 2-Column Editorial Flip Grid */}
          <div className="experience-bento-grid">
            {filteredItems.map((item) => {
              const isFlipped = flippedId === item.id;
              const isHonor = item.category === 'Competition Award';

              const reportRows = item.fieldReport
                ? [
                    { label: 'Role', value: item.fieldReport.role },
                    { label: 'Constraint', value: item.fieldReport.constraint },
                    { label: 'Execution', value: item.fieldReport.execution },
                    { label: 'Outcome', value: item.fieldReport.outcome },
                  ]
                : [];

              return (
                <article
                  key={item.id}
                  className={`experience-flip-card ${isHonor ? 'experience-card-honored' : ''} ${
                    isFlipped ? 'is-flipped' : ''
                  }`}
                >
                  <div className={`experience-flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
                    {/* Front Face: Milestone Overview */}
                    <div
                      className="experience-flip-face experience-flip-face--front responsive-card spotlight-surface reveal-card"
                      aria-hidden={isFlipped}
                    >
                      <div>
                        <div className="experience-card-top-row">
                          <span className="experience-card-category">{item.category}</span>

                          <div className="experience-card-year">
                            <Calendar size={13} color="var(--text-muted)" aria-hidden="true" />
                            <span>{item.year}</span>
                          </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <div className="experience-card-title-row">
                            <h3 className="experience-card-title">{item.title}</h3>

                            {item.awardBadge && (
                              <span
                                className={`experience-award-badge ${
                                  isHonor ? 'experience-award-badge--honor' : ''
                                }`}
                              >
                                {item.isTeamAward ? (
                                  <Trophy size={12} aria-hidden="true" />
                                ) : (
                                  <Award size={12} aria-hidden="true" />
                                )}
                                <span>{item.awardBadge}</span>
                              </span>
                            )}
                          </div>

                          <div className="experience-card-event">{item.event}</div>
                          <div className="experience-card-org">{item.organization}</div>
                        </div>

                        <p className="experience-card-desc">{item.description}</p>
                      </div>

                      <footer className="experience-card-footer">
                        <div className="experience-card-meta">
                          {item.isTeamAward ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                              <Users size={13} color="var(--text-muted)" aria-hidden="true" />
                              <span>Team build</span>
                            </div>
                          ) : (
                            <span>Individual milestone</span>
                          )}
                        </div>

                        <div className="experience-card-actions">
                          {item.projectRef && onOpenProjects && (
                            <button
                              type="button"
                              onClick={() => onOpenProjects(item.projectRef)}
                              className="experience-project-link"
                              tabIndex={isFlipped ? -1 : undefined}
                            >
                              <span>View Project</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </button>
                          )}

                          <button
                            ref={(el) => {
                              frontButtonRefs.current[item.id] = el;
                            }}
                            type="button"
                            onClick={() => toggleFlip(item.id, 'front')}
                            className="experience-folio-link"
                            aria-expanded={isFlipped}
                            aria-label={`Flip card to view field report for ${item.title}`}
                            tabIndex={isFlipped ? -1 : undefined}
                          >
                            <span>Field Report →</span>
                          </button>
                        </div>
                      </footer>
                    </div>

                    {/* Back Face: Field Report Page */}
                    <div
                      className="experience-flip-face experience-flip-face--back responsive-card spotlight-surface"
                      aria-hidden={!isFlipped}
                    >
                      <div className="experience-back-body">
                        <div className="experience-back-top">
                          <div className="experience-card-top-row" style={{ marginBottom: '6px' }}>
                            <span className="experience-back-eyebrow">
                              <FileText size={12} aria-hidden="true" />
                              <span>Field Report</span>
                            </span>

                            <div className="experience-card-year">
                              <Calendar size={13} color="var(--text-muted)" aria-hidden="true" />
                              <span>{item.year}</span>
                            </div>
                          </div>

                          <h4 className="experience-back-title">{item.title}</h4>
                          <p className="experience-back-subtitle">
                            {item.event} · {item.organization}
                          </p>
                        </div>

                        {reportRows.length > 0 ? (
                          <dl className="experience-back-report">
                            {reportRows.map((row) => (
                              <div key={row.label} className="experience-back-report-item">
                                <dt className="experience-report-label">{row.label}</dt>
                                <dd className="experience-report-value">{row.value}</dd>
                              </div>
                            ))}
                          </dl>
                        ) : (
                          <p className="experience-card-desc">{item.description}</p>
                        )}
                      </div>

                      <footer className="experience-card-footer">
                        <div className="experience-card-meta">
                          <span>{item.awardBadge || item.category}</span>
                        </div>

                        <div className="experience-card-actions">
                          {item.postUrl && (
                            <a
                              href={item.postUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="experience-project-link"
                              tabIndex={isFlipped ? undefined : -1}
                              aria-label={`Read LinkedIn recap for ${item.title}`}
                            >
                              <span>Recap Post</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          )}

                          {item.projectRef && onOpenProjects && (
                            <button
                              type="button"
                              onClick={() => onOpenProjects(item.projectRef)}
                              className="experience-project-link"
                              tabIndex={isFlipped ? undefined : -1}
                            >
                              <span>Inspect Project</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </button>
                          )}

                          <button
                            ref={(el) => {
                              backButtonRefs.current[item.id] = el;
                            }}
                            type="button"
                            onClick={() => toggleFlip(item.id, 'back')}
                            className="experience-folio-link"
                            aria-expanded={isFlipped}
                            aria-label={`Flip back to overview for ${item.title}`}
                            tabIndex={isFlipped ? undefined : -1}
                          >
                            <span>← Overview</span>
                          </button>
                        </div>
                      </footer>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
export default ExperienceSection;
