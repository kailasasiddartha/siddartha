import React, { useEffect, useRef, useState } from 'react';
import { Activity, Eye, Layers, ShieldAlert, ShieldCheck, Users } from 'lucide-react';

interface ProjectPreviewStageProps {
  projectId: string;
}

const AAVARTA_VIEWS = [
  { id: 'rgb', label: 'Natural RGB', color: '#38BDF8' },
  { id: 'flow', label: 'Current flow', color: '#34D399' },
  { id: 'veins', label: 'Convergence veins', color: '#FBBF24' },
  { id: 'obs', label: 'Observability vision', color: '#A78BFA' },
  { id: 'hyp', label: 'Hypothesis envelope', color: '#F87171' },
  { id: 'dispatch', label: 'Dispatch', color: '#60A5FA' },
] as const;

const AavartaPreview: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeView, setActiveView] = useState<(typeof AAVARTA_VIEWS)[number]>(AAVARTA_VIEWS[0]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles = Array.from({ length: 72 }, (_, idx) => ({
      x: ((idx * 53) % width),
      y: ((idx * 37) % height),
      speed: 0.55 + (idx % 5) * 0.22,
      phase: idx * 0.4,
    }));

    let rafId = 0;
    const drawFrame = (t: number) => {
      ctx.fillStyle = '#0A0E14';
      ctx.fillRect(0, 0, width, height);

      // Stylized procedural coastline curve
      ctx.beginPath();
      ctx.moveTo(0, height * 0.85);
      ctx.quadraticCurveTo(width * 0.3, height * 0.68, width * 0.52, height * 0.78);
      ctx.quadraticCurveTo(width * 0.78, height * 0.9, width, height * 0.62);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = '#18222F';
      ctx.fill();

      // Drift particles
      for (const p of particles) {
        if (!reduced) {
          p.x = (p.x + p.speed) % width;
          p.y = p.y + Math.sin(t * 0.002 + p.phase) * 0.35;
          if (p.y < 10) p.y = height * 0.65;
          if (p.y > height * 0.75) p.y = 14;
        }
        ctx.fillStyle = activeView.color;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Vessel marker
      ctx.fillStyle = '#F5F5F7';
      ctx.fillRect(width * 0.46, height * 0.42, 22, 7);
      ctx.fillStyle = activeView.color;
      ctx.fillRect(width * 0.49, height * 0.36, 8, 6);

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [activeView]);

  return (
    <div className="preview-stage">
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Eye size={13} aria-hidden="true" />
          <span>Interactive Drift Observatory (262,144 GPU particles prototype)</span>
        </span>
      </div>
      <canvas ref={canvasRef} width={520} height={136} className="preview-aavarta-canvas" />
      <div className="preview-chip-row">
        {AAVARTA_VIEWS.map((view) => (
          <button
            key={view.id}
            type="button"
            onClick={() => setActiveView(view)}
            className={`preview-chip ${activeView.id === view.id ? 'active' : ''}`}
          >
            {view.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const EARTH_TARGETS = [
  { id: 'pothole', label: 'Road Potholes', stage: 'Surface fracture & road hazard triage' },
  { id: 'waste', label: 'Waste Accumulation', stage: 'Illegal dumping detection & zone log' },
  { id: 'water', label: 'Water Pollution', stage: 'Surface runoff & turbidity analysis' },
] as const;

const EarthLensPreview: React.FC = () => {
  const [target, setTarget] = useState<(typeof EARTH_TARGETS)[number]>(EARTH_TARGETS[0]);
  return (
    <div className="preview-stage">
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Layers size={13} aria-hidden="true" />
          <span>Multimodal Civic Issue Detection</span>
        </span>
      </div>
      <div className="preview-pipeline-box">
        <div className="preview-pipeline-step">Multimodal Input</div>
        <span aria-hidden="true">→</span>
        <div className="preview-pipeline-step active">{target.label}</div>
        <span aria-hidden="true">→</span>
        <div className="preview-pipeline-step">Municipal Alert</div>
      </div>
      <p className="preview-stage-caption">{target.stage}</p>
      <div className="preview-chip-row">
        {EARTH_TARGETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTarget(item)}
            className={`preview-chip ${target.id === item.id ? 'active' : ''}`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const HealthGridPreview: React.FC = () => {
  const [mode, setMode] = useState<'raw' | 'synthetic'>('synthetic');
  return (
    <div className="preview-stage">
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Activity size={13} aria-hidden="true" />
          <span>Privacy-Preserving Cohort Pipeline</span>
        </span>
      </div>
      <div className="preview-pipeline-box">
        <div className={`preview-pipeline-step ${mode === 'raw' ? 'active' : ''}`}>
          Protected Records
        </div>
        <span aria-hidden="true">→</span>
        <div className="preview-pipeline-step">Cohort Synthesizer</div>
        <span aria-hidden="true">→</span>
        <div className={`preview-pipeline-step ${mode === 'synthetic' ? 'active' : ''}`}>
          Synthetic Research Cohort
        </div>
      </div>
      <p className="preview-stage-caption">
        {mode === 'raw'
          ? 'Personal health identifiers stay isolated and never leave the private boundary.'
          : 'Simulated clinical cohorts preserve statistical patterns for safe research analytics.'}
      </p>
      <div className="preview-chip-row">
        <button
          type="button"
          onClick={() => setMode('raw')}
          className={`preview-chip ${mode === 'raw' ? 'active' : ''}`}
        >
          Source Boundary
        </button>
        <button
          type="button"
          onClick={() => setMode('synthetic')}
          className={`preview-chip ${mode === 'synthetic' ? 'active' : ''}`}
        >
          Synthetic Output
        </button>
      </div>
    </div>
  );
};

const GhostQueuePreview: React.FC = () => {
  const [serving, setServing] = useState(4);
  const [lastToken, setLastToken] = useState(7);
  return (
    <div className="preview-stage">
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Users size={13} aria-hidden="true" />
          <span>Live Turn Synchronization Preview</span>
        </span>
      </div>
      <div className="preview-queue-row">
        <div className="preview-queue-stat">
          <span>Now Serving</span>
          <strong>#{String(serving).padStart(2, '0')}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Waiting</span>
          <strong>{Math.max(0, lastToken - serving)}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Latest Token</span>
          <strong>#{String(lastToken).padStart(2, '0')}</strong>
        </div>
      </div>
      <div className="preview-chip-row">
        <button
          type="button"
          onClick={() => setLastToken((n) => n + 1)}
          className="preview-chip"
        >
          + Issue Virtual Token
        </button>
        <button
          type="button"
          onClick={() => setServing((n) => (n < lastToken ? n + 1 : n))}
          className="preview-chip active"
        >
          Advance Turn
        </button>
      </div>
    </div>
  );
};

const FinTeensPreview: React.FC = () => {
  const [monthly, setMonthly] = useState(50);
  const [years, setYears] = useState(10);
  const rate = 0.08 / 12;
  const months = years * 12;
  const futureValue = Math.round(monthly * ((Math.pow(1 + rate, months) - 1) / rate));
  const contributed = monthly * months;

  return (
    <div className="preview-stage">
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <span>Compounding Interactive Preview (8% annual example)</span>
        </span>
      </div>
      <div className="preview-queue-row">
        <div className="preview-queue-stat">
          <span>Monthly Save</span>
          <strong>${monthly}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Saved Total</span>
          <strong>${contributed.toLocaleString()}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Compounded ({years}y)</span>
          <strong>${futureValue.toLocaleString()}</strong>
        </div>
      </div>
      <div className="preview-slider-row">
        <label>
          <span>Monthly: ${monthly}</span>
          <input
            type="range"
            min={10}
            max={200}
            step={10}
            value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))}
          />
        </label>
        <label>
          <span>Years: {years}</span>
          <input
            type="range"
            min={2}
            max={25}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
};

const KavachaPreview: React.FC = () => {
  const [enforced, setEnforced] = useState(false);
  return (
    <div className="preview-stage">
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          {enforced ? (
            <ShieldCheck size={13} aria-hidden="true" />
          ) : (
            <ShieldAlert size={13} aria-hidden="true" />
          )}
          <span>Linux SOC Human-in-the-Loop Defense Flow</span>
        </span>
      </div>
      <div className="preview-pipeline-box">
        <div className="preview-pipeline-step">Detect Threat</div>
        <span aria-hidden="true">→</span>
        <div className="preview-pipeline-step">Reversible Fix</div>
        <span aria-hidden="true">→</span>
        <div className={`preview-pipeline-step ${!enforced ? 'active' : ''}`}>
          Human Approval
        </div>
        <span aria-hidden="true">→</span>
        <div className={`preview-pipeline-step ${enforced ? 'active' : ''}`}>
          Kernel Enforce
        </div>
      </div>
      <p className="preview-stage-caption">
        {enforced
          ? 'Action approved: reversible rule enforced live in the Linux kernel.'
          : 'Awaiting operator confirmation before applying the smallest reversible action.'}
      </p>
      <div className="preview-chip-row">
        <button
          type="button"
          onClick={() => setEnforced(true)}
          className={`preview-chip ${enforced ? 'active' : ''}`}
        >
          Approve &amp; Enforce
        </button>
        <button
          type="button"
          onClick={() => setEnforced(false)}
          className={`preview-chip ${!enforced ? 'active' : ''}`}
        >
          Revert Action
        </button>
      </div>
    </div>
  );
};

export const ProjectPreviewStage: React.FC<ProjectPreviewStageProps> = ({ projectId }) => {
  if (projectId === 'aavarta') return <AavartaPreview />;
  if (projectId === 'earth-lens') return <EarthLensPreview />;
  if (projectId === 'healthgrid') return <HealthGridPreview />;
  if (projectId === 'ghost-queue') return <GhostQueuePreview />;
  if (projectId === 'finteens') return <FinTeensPreview />;
  if (projectId === 'kavacha') return <KavachaPreview />;
  return null;
};
