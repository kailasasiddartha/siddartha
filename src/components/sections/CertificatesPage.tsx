import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CERTIFICATES_DATA } from '../../config/portfolioData';
import { CertFilter, CertificateItem } from '../../types';
import { CertificatesSection } from './CertificatesSection';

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
    return ['Telangana State Winner', '2nd Place', 'Top 10 Finalist'].includes(
      cert.badge ?? '',
    );
  }
  if (filter === 'Hackathons') {
    return (
      Boolean(cert.projectRef) ||
      cert.title.toLowerCase().includes('hackathon') ||
      cert.title.toLowerCase().includes('hackfest') ||
      cert.title.toLowerCase().includes('codestorm')
    );
  }
  return (
    !cert.projectRef &&
    !cert.title.toLowerCase().includes('hackathon') &&
    !cert.title.toLowerCase().includes('hackfest') &&
    !cert.title.toLowerCase().includes('codestorm')
  );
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
    [activeFilter],
  );

  const filterBar = (
    <div className="certs-page-controls">
      <div className="projects-topbar" style={{ marginBottom: '16px' }}>
        <button type="button" onClick={onBack} className="projects-back-btn">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back to Education</span>
        </button>
      </div>

      <div
        className="experience-filter-bar"
        role="group"
        aria-label="Filter certificates"
        style={{ marginBottom: '22px' }}
      >
        {FILTER_OPTIONS.map((opt) => {
          const count = CERTIFICATES_DATA.filter((cert) =>
            matchesCertFilter(cert, opt.id),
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
    </div>
  );

  return (
    <div
      className="projects-page-wrapper"
      style={{ paddingTop: '72px', color: 'var(--text-primary)', zIndex: 20 }}
    >
      <CertificatesSection
        id="certificates-archive"
        certificates={filteredCertificates}
        onOpenProjects={onOpenProjects}
        headerSlot={filterBar}
      />
    </div>
  );
};

export default CertificatesPage;
