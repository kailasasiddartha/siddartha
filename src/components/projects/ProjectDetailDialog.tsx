import React, { useEffect, useRef } from 'react';
import { X, Github, ExternalLink, Award, CheckCircle2, Mail } from 'lucide-react';
import { ProjectItem } from '../../types';
import { ProjectPreviewStage } from './ProjectPreviewStage';

interface ProjectDetailDialogProps {
  project: ProjectItem | null;
  onClose: () => void;
  onDiscussProject?: (project: ProjectItem) => void;
}

export const ProjectDetailDialog: React.FC<ProjectDetailDialogProps> = ({
  project,
  onClose,
  onDiscussProject,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const body = dialog.querySelector<HTMLElement>('.project-dialog-body');
      if (body) {
        body.scrollTop = 0;
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback for browsers without native closedby="any" support (e.g. Safari)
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

    const handleWheel = (e: WheelEvent) => {
      const body = dialog.querySelector<HTMLElement>('.project-dialog-body');
      if (!body || !body.contains(e.target as Node) || body.scrollHeight <= body.clientHeight + 1) {
        e.preventDefault();
        return;
      }
      const atTop = body.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = body.scrollTop + body.clientHeight >= body.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input[type="range"]')) {
        return;
      }
      const body = dialog.querySelector<HTMLElement>('.project-dialog-body');
      if (!body || !body.contains(e.target as Node) || body.scrollHeight <= body.clientHeight + 1) {
        e.preventDefault();
      }
    };

    dialog.addEventListener('wheel', handleWheel, { passive: false });
    dialog.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('wheel', handleWheel);
      dialog.removeEventListener('touchmove', handleTouchMove);
      cleanupFallback?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {project && (
        <>
          <div className="project-dialog-header">
            <div className="project-dialog-meta">
              <span className="project-dialog-category">{project.category}</span>
              <span className="project-dialog-status">{project.status}</span>
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="project-dialog-close"
                aria-label="Close project details"
                autoFocus
              >
                <X size={18} aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="project-dialog-body">
            <div className="project-dialog-col-main">
              <h2 id="project-dialog-title" className="project-dialog-title">
                {project.title}
              </h2>

              <p className="project-dialog-tagline">{project.tagline}</p>

              {project.event && (
                <div className="project-dialog-event">
                  <Award size={15} aria-hidden="true" />
                  <span>{project.event}</span>
                </div>
              )}

              <p className="project-dialog-description">{project.description}</p>

              <ProjectPreviewStage projectId={project.id} variant="dialog" isActive={Boolean(project)} />
            </div>

            <div className="project-dialog-col-details">
              {project.highlights && project.highlights.length > 0 && (
                <div className="project-dialog-highlights">
                  <h3 className="project-dialog-subhead">Key Highlights</h3>
                  <ul>
                    {project.highlights.map((hl) => (
                      <li key={hl}>
                        <CheckCircle2 size={15} aria-hidden="true" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.certificates && project.certificates.length > 0 && (
                <div className="project-dialog-highlights">
                  <h3 className="project-dialog-subhead">Verified Certificates</h3>
                  <ul>
                    {project.certificates.map((cert) => (
                      <li key={cert}>
                        <Award size={15} aria-hidden="true" />
                        <span>{cert}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="project-dialog-tags">
                {project.tags.map((tag) => (
                  <span key={tag} className="project-dialog-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="project-dialog-actions">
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
                className="project-btn-primary"
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>Live Site</span>
              </a>
            )}
            {onDiscussProject && (
              <button
                type="button"
                onClick={() => onDiscussProject(project)}
                className="project-btn-secondary"
              >
                <Mail size={15} aria-hidden="true" />
                <span>Discuss Build</span>
              </button>
            )}
          </div>
        </>
      )}
    </dialog>
  );
};
