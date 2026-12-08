import React from 'react';
import { ArrowLeft, Github, ExternalLink } from 'lucide-react';
import { PROJECTS_DATA } from '../../config/portfolioData';

interface ProjectsPageProps {
  onBackToHome: () => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onBackToHome }) => {
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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
        <div className="section-inner">
          {/* Top Header bar with Back button */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '36px',
            }}
          >
            <button
              type="button"
              onClick={onBackToHome}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 22px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-surface)',
                border: '1.5px solid var(--border-subtle)',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all var(--transition-fast)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateX(-3px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateX(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
              }}
            >
              <ArrowLeft size={18} />
              <span>Back to Home</span>
            </button>
          </div>

          {/* Page Hero */}
          <div>
            <div className="section-pill">
              <span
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

            <p className="section-lead">
              A curated showcase of verified technical systems, distributed engines, spatial tools, and interactive applications developed by Siddartha Kailasa.
            </p>
          </div>

        {/* Projects Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
            gap: '24px',
            marginBottom: '64px',
          }}
        >
          {PROJECTS_DATA.map((project) => (
            <div
              key={project.id}
              className="responsive-card"
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all var(--transition-normal)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
              }}
            >
              <div>
                {/* Category & Status Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '18px',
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

                <h2
                  style={{
                    fontSize: '24px',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.02em',
                    marginBottom: '8px',
                  }}
                >
                  {project.title}
                </h2>

                <p
                  style={{
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: '16px',
                    lineHeight: '1.4',
                  }}
                >
                  {project.tagline}
                </p>

                <p
                  style={{
                    fontSize: '14px',
                    color: 'var(--text-muted)',
                    lineHeight: '1.65',
                    marginBottom: '24px',
                  }}
                >
                  {project.description}
                </p>

                {/* Tech Badges */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginBottom: '28px',
                  }}
                >
                  {project.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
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
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    paddingTop: '20px',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                      fontWeight: 600,
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <Github size={15} />
                    <span>Repository</span>
                  </a>
                )}

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--gradient-pink-orange)',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 600,
                      boxShadow: 'var(--shadow-pill)',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <ExternalLink size={15} />
                    <span>Live Site</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
    </div>
  );
};
