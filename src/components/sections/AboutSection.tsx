import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { playTactileSound } from '../../utils/tactileSound';
import { BUILD_LOOP_STEPS } from '../about/aboutPinboardModel';
import { HangingIdCard } from '../about/HangingIdCard';

interface AboutSectionProps {
  onOpenProjects?: (projectId?: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = () => {
  const [openStep, setOpenStep] = useState<number | null>(0);

  const handleToggleStep = (idx: number) => {
    playTactileSound('detent');
    setOpenStep((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="about"
      className="portfolio-section about-studio-section"
      aria-labelledby="about-studio-heading"
    >
      <div className="section-container">
        <div className="about-pinboard-frame about-gallery-frame">
          <div className="about-gallery-grid">
            {/* Left Column: First-Person Story */}
            <div className="about-col-left">
              <span className="about-eyebrow">02 // ABOUT</span>
              <h2 id="about-studio-heading" className="about-gallery-heading">
                Meet the engineer
                <span className="about-gallery-heading-muted">behind the work.</span>
              </h2>

              <p className="about-lead-copy">
                I’m <strong>Siddartha Kailasa</strong>. I don’t learn by reading documentation cover to cover—I learn by pulling systems apart, breaking them on purpose, and rebuilding them until I understand every layer underneath.
              </p>

              <p className="about-sub-copy">
                Whether I’m working on AI models, web interfaces, or lower-level systems, I care most about clarity under pressure: stripping away noise, testing assumptions early, and building software that feels fast, intentional, and real.
              </p>
            </div>

            {/* Center Column: Top-Hung Frameless Lanyard ID Card */}
            <div className="about-col-center">
              <HangingIdCard />
            </div>

            {/* Right Column: Clean 01–04 Dropdown Accordion (How I Build) */}
            <div className="about-col-right">
              <span className="about-eyebrow">HOW I BUILD // 0 → 1</span>

              <div className="about-loop-accordion" role="list">
                {BUILD_LOOP_STEPS.map((step, idx) => {
                  const isOpen = openStep === idx;
                  const panelId = `about-loop-panel-${step.code}`;
                  return (
                    <div
                      key={step.code}
                      className={`about-loop-item ${isOpen ? 'is-open' : ''}`}
                      role="listitem"
                    >
                      <button
                        type="button"
                        className="about-loop-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => handleToggleStep(idx)}
                      >
                        <span className="about-loop-code">{step.code}</span>
                        <span className="about-loop-title">{step.label}</span>
                        <ChevronDown
                          size={15}
                          strokeWidth={2.2}
                          className="about-loop-chevron"
                          aria-hidden="true"
                        />
                      </button>

                      <div id={panelId} className="about-loop-panel" aria-hidden={!isOpen}>
                        <div className="about-loop-panel-inner">
                          <p className="about-loop-desc">{step.rule}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
