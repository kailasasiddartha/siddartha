import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ACHIEVEMENTS_DATA } from '../../config/portfolioData';
import { AchievementItem } from '../../types';
import { ArrowUpRight, Award, Calendar, FileText, Trophy, Users, X } from 'lucide-react';

interface ExperienceSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

type ExperienceFilter = 'All' | AchievementItem['category'];

const FILTER_OPTIONS: Array<{ id: ExperienceFilter; label: string }> = [
  { id: 'All', label: 'All Milestones' },
  { id: 'Competition Award', label: 'Competitions' },
  { id: 'Community & Organizing', label: 'Community' },
  { id: 'Technical Program', label: 'Programs' },
];

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ onOpenProjects }) => {
  const [activeFilter, setActiveFilter] = useState<ExperienceFilter>('All');
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return ACHIEVEMENTS_DATA;
    return ACHIEVEMENTS_DATA.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const handleFilterChange = (filter: ExperienceFilter) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startVT = (document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }).startViewTransition;

    if (startVT && !reduced) {
      const t = startVT.call(document, () => {
        flushSync(() => setActiveFilter(filter));
      });
      t.finished.catch(() => {});
    } else {
      setActiveFilter(filter);
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedAchievement) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedAchievement]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      dialog.returnValue = '';
      setSelectedAchievement(null);
    };
    dialog.addEventListener('close', onClose);

    // Light-dismiss fallback for browsers without native closedby="any" support
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', onClose);
      cleanupFallback?.();
    };
  }, []);

  return (
    <section id="experience" className="portfolio-section section-atmo-red">
      <div className="section-container">
        <div className="section-inner">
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
            03 / Experience &amp; Achievements
          </div>

          <h2 className="section-heading">
            Hackathons, Community Organizing &amp; <span style={{ color: 'var(--color-red)' }}>Technical Activities</span>.
          </h2>

          <p className="section-lead" style={{ marginBottom: '26px' }}>
            Competitive hackathons, collaborative community execution with GDGoC GRIET, and industry developer programs.
          </p>

          {/* Interactive Category Filter Bar */}
          <div className="experience-filter-bar" role="group" aria-label="Filter experience milestones">
            {FILTER_OPTIONS.map((opt) => {
              const count =
                opt.id === 'All'
                  ? ACHIEVEMENTS_DATA.length
                  : ACHIEVEMENTS_DATA.filter((item) => item.category === opt.id).length;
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

          {/* Responsive Bento Grid */}
          <div
            className={
              activeFilter === 'All'
                ? 'experience-bento-grid'
                : 'experience-bento-grid experience-bento-filtered'
            }
          >
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`responsive-card interactive-card spotlight-surface reveal-card ${
                  activeFilter === 'All'
                    ? item.isTeamAward
                      ? 'experience-card-featured'
                      : 'experience-card-standard'
                    : 'experience-card-filtered-item'
                }`}
                style={{
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '14px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {item.category}
                    </span>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Calendar size={13} color="var(--text-muted)" aria-hidden="true" />
                      <span>{item.year}</span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '6px',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '18px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          margin: 0,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {item.title}
                      </h3>

                      {item.awardBadge && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 9px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--bg-pill)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-secondary)',
                            fontSize: '11.5px',
                            fontWeight: 700,
                          }}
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

                    <div
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        marginBottom: '2px',
                      }}
                    >
                      {item.event}
                    </div>

                    <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                      {item.organization}
                    </div>
                  </div>

                  <p
                    style={{
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      lineHeight: '1.6',
                      margin: '0 0 16px 0',
                    }}
                  >
                    {item.description}
                  </p>
                </div>

                {/* Uniform Interactive Card Footer */}
                <div className="experience-card-footer">
                  <div className="experience-card-meta">
                    {item.isTeamAward && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Users size={14} color="var(--text-muted)" aria-hidden="true" />
                        <span>Team submission</span>
                      </div>
                    )}
                  </div>

                  <div className="experience-card-actions">
                    <button
                      type="button"
                      onClick={() => setSelectedAchievement(item)}
                      className="experience-action-btn"
                      aria-label={`Open field report for ${item.title}`}
                    >
                      <FileText size={13} aria-hidden="true" />
                      <span>Field Report</span>
                    </button>

                    {item.projectRef && onOpenProjects && (
                      <button
                        type="button"
                        onClick={() => onOpenProjects(item.projectRef)}
                        className="experience-project-link"
                      >
                        <span>View Project</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Field-Report Specimen Modal */}
      <dialog
        ref={dialogRef}
        className="project-dialog"
        aria-labelledby="experience-dialog-title"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {selectedAchievement && (
          <div className="project-dialog-inner">
            <div className="project-dialog-header">
              <div className="project-dialog-meta">
                <span className="project-dialog-category experience-dialog-category">
                  {selectedAchievement.category}
                </span>
                <span className="project-dialog-status">{selectedAchievement.year}</span>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  className="project-dialog-close"
                  aria-label="Close field report"
                  autoFocus
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </form>
            </div>

            <h1 id="experience-dialog-title" className="project-dialog-title">
              {selectedAchievement.title}
            </h1>

            <p className="project-dialog-tagline">
              {selectedAchievement.event} · {selectedAchievement.organization}
            </p>

            {selectedAchievement.fieldReport ? (
              <div className="experience-report-grid">
                <div className="experience-report-row">
                  <div className="experience-report-label">Role</div>
                  <div className="experience-report-value">
                    {selectedAchievement.fieldReport.role}
                  </div>
                </div>
                <div className="experience-report-row">
                  <div className="experience-report-label">Constraint</div>
                  <div className="experience-report-value">
                    {selectedAchievement.fieldReport.constraint}
                  </div>
                </div>
                <div className="experience-report-row">
                  <div className="experience-report-label">Execution</div>
                  <div className="experience-report-value">
                    {selectedAchievement.fieldReport.execution}
                  </div>
                </div>
                <div className="experience-report-row">
                  <div className="experience-report-label">Outcome</div>
                  <div className="experience-report-value">
                    {selectedAchievement.fieldReport.outcome}
                  </div>
                </div>
              </div>
            ) : (
              <p className="project-dialog-description">{selectedAchievement.description}</p>
            )}

            <div className="project-dialog-actions">
              {selectedAchievement.projectRef && onOpenProjects && (
                <button
                  type="button"
                  onClick={() => {
                    const refId = selectedAchievement.projectRef;
                    setSelectedAchievement(null);
                    onOpenProjects(refId);
                  }}
                  className="project-btn-primary"
                >
                  <span>Inspect Project</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedAchievement(null)}
                className="project-btn-secondary"
              >
                <span>Close</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};
export default ExperienceSection;
