import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Award } from 'lucide-react';
import { CERTIFICATES_DATA } from '../../config/portfolioData';
import { CertFilter, CertificateItem } from '../../types';

interface CertificatesPageProps {
  activeFilter?: CertFilter;
  onActiveFilterChange?: (filter: CertFilter) => void;
  onBack: () => void;
  onOpenProjects?: (projectId?: string) => void;
}

const FILTER_OPTIONS: Array<{ id: CertFilter; label: string }> = [
  { id: 'All', label: 'All Certificates' },
  { id: 'Honors', label: 'Awards & Honors' },
  { id: 'Hackathons', label: 'Hackathons' },
  { id: 'Workshops & Events', label: 'Workshops & Events' },
];

function matchesCertFilter(cert: CertificateItem, filter: CertFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Honors') {
    return ['Telangana State Winner', '2nd Place', 'Top 10 Finalist'].includes(cert.badge ?? '');
  }
  if (filter === 'Hackathons') {
    return Boolean(cert.projectRef) || cert.title.toLowerCase().includes('hackathon');
  }
  return !cert.projectRef && !cert.title.toLowerCase().includes('hackathon');
}

export const CertificatesPage: React.FC<CertificatesPageProps> = ({
  activeFilter: controlledFilter,
  onActiveFilterChange,
  onBack,
  onOpenProjects,
}) => {
  const [localFilter, setLocalFilter] = useState<CertFilter>('All');
  const activeFilter = controlledFilter ?? localFilter;
  const setActiveFilter = (filter: CertFilter) => {
    if (onActiveFilterChange) {
      onActiveFilterChange(filter);
    } else {
      setLocalFilter(filter);
    }
  };

  const filteredCertificates = useMemo(
    () => CERTIFICATES_DATA.filter((cert) => matchesCertFilter(cert, activeFilter)),
    [activeFilter]
  );

  return (
    <div
      className="projects-page-wrapper portfolio-section section-atmo-yellow"
      style={{ alignItems: 'flex-start', color: 'var(--text-primary)', zIndex: 20 }}
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="projects-topbar">
            <button type="button" onClick={onBack} className="projects-back-btn">
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back to Education</span>
            </button>
          </div>

          <div className="section-pill">
            <span
              aria-hidden="true"
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-yellow)',
              }}
            />
            <span>Verified Credentials &amp; Awards</span>
          </div>

          <h1 className="section-heading">
            Certificates &amp; <span style={{ color: 'var(--color-yellow)' }}>Accreditations</span>.
          </h1>

          <p className="section-lead" style={{ marginBottom: '26px' }}>
            Competition honors, hackathon builds, and technical workshops verified from official certificates—linked directly to their corresponding projects.
          </p>

          <div className="experience-filter-bar" role="group" aria-label="Filter certificates">
            {FILTER_OPTIONS.map((opt) => {
              const count = CERTIFICATES_DATA.filter((cert) =>
                matchesCertFilter(cert, opt.id)
              ).length;
              const isSelected = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(opt.id)}
                  className={`experience-filter-pill education-cert-filter ${
                    isSelected ? 'active' : ''
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="experience-filter-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="education-certs-grid">
            {filteredCertificates.map((cert) => (
              <article key={cert.id} className="responsive-card spotlight-surface education-cert-card">
                <div>
                  <div className="education-cert-top">
                    <span className="education-cert-date">{cert.date}</span>
                    {cert.badge && (
                      <span className="education-cert-badge">
                        <Award size={11} aria-hidden="true" style={{ marginRight: '4px', verticalAlign: '-1px' }} />
                        {cert.badge}
                      </span>
                    )}
                  </div>

                  <h2 className="education-cert-title">{cert.title}</h2>
                  <div className="education-cert-issuer">{cert.issuer}</div>
                  <p className="education-cert-desc">{cert.description}</p>
                </div>

                <div>
                  {cert.skills.length > 0 && (
                    <div className="education-cert-skills">
                      {cert.skills.map((skill) => (
                        <span key={skill} className="education-cert-skill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {(cert.projectRef || cert.credentialUrl) && (
                    <div className="education-cert-actions">
                      {cert.projectRef && onOpenProjects && (
                        <button
                          type="button"
                          onClick={() => onOpenProjects(cert.projectRef)}
                          className="education-cert-link-btn"
                        >
                          <span>Inspect Project</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </button>
                      )}

                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="education-cert-link-btn"
                        >
                          <span>View Credential</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificatesPage;
