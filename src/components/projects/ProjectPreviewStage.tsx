import React, { useEffect, useId, useRef, useState } from 'react';
import { Activity, Eye, Layers, ShieldAlert, ShieldCheck, Users } from 'lucide-react';

type ProjectPreviewVariant = 'compact' | 'dialog';

interface ProjectPreviewStageProps {
  projectId: string;
  variant?: ProjectPreviewVariant;
  isActive?: boolean;
  onActivate?: () => void;
  onToggleActive?: () => void;
}

interface SubPreviewProps {
  variant: ProjectPreviewVariant;
  isActive: boolean;
  onActivate?: () => void;
  onToggleActive?: () => void;
}

const LiveStatusButton: React.FC<{
  variant: ProjectPreviewVariant;
  isActive: boolean;
  onToggleActive?: () => void;
}> = ({ variant, isActive, onToggleActive }) => {
  if (variant !== 'compact' || !onToggleActive) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggleActive();
      }}
      className={`preview-live-toggle ${isActive ? 'live' : 'standby'}`}
      aria-label={isActive ? 'Pause live preview' : 'Activate live preview'}
    >
      <span className="preview-led" aria-hidden="true" />
      <span>{isActive ? 'Live' : 'Standby'}</span>
    </button>
  );
};

const AAVARTA_VIEWS = [
  { id: 'rgb', label: 'Natural RGB', color: '#38BDF8', featured: true },
  { id: 'flow', label: 'Current flow', color: '#34D399', featured: true },
  { id: 'veins', label: 'Convergence', color: '#FBBF24', featured: true },
  { id: 'obs', label: 'Observability vision', color: '#A78BFA', featured: false },
  { id: 'hyp', label: 'Hypothesis envelope', color: '#F87171', featured: false },
  { id: 'dispatch', label: 'Dispatch', color: '#60A5FA', featured: false },
] as const;

const AavartaPreview: React.FC<SubPreviewProps> = ({
  variant,
  isActive,
  onActivate,
  onToggleActive,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef(
    Array.from({ length: 72 }, (_, idx) => ({
      x: (idx * 53) % 520,
      y: (idx * 37) % 136,
      speed: 0.65 + (idx % 5) * 0.25,
      phase: idx * 0.4,
    }))
  );
  const [activeView, setActiveView] = useState<(typeof AAVARTA_VIEWS)[number]>(AAVARTA_VIEWS[0]);
  const [isVisible, setIsVisible] = useState(true);

  // Track container visibility via contentvisibilityautostatechange + IntersectionObserver fallback
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const handleVisibility = (event: Event) => {
      const skipped = (event as Event & { skipped?: boolean }).skipped;
      if (typeof skipped === 'boolean') {
        setIsVisible(!skipped);
      }
    };
    el.addEventListener('contentvisibilityautostatechange', handleVisibility);

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsVisible(entry.isIntersecting);
          }
        },
        { rootMargin: '120px' }
      );
      observer.observe(el);
    }

    return () => {
      el.removeEventListener('contentvisibilityautostatechange', handleVisibility);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = variant === 'compact' ? 360 : 520;
    const height = variant === 'compact' ? 68 : 136;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = isActive && isVisible && !reduced;

    let rafId = 0;
    let lastT = 0;
    const drawFrame = (t: number, advance: boolean) => {
      const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 1 / 60;
      lastT = t;
      const step = dt * 60;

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

      const viewFactor =
        activeView.id === 'flow'
          ? 1.65
          : activeView.id === 'veins'
            ? 0.85
            : activeView.id === 'dispatch'
              ? 1.25
              : 1;
      for (const p of particlesRef.current) {
        const px = (p.x / 520) * width;
        const py = (p.y / 136) * height;
        if (advance) {
          p.x = (p.x + p.speed * viewFactor * step) % 520;
          const waveAmp = activeView.id === 'veins' ? 0.65 : 0.35;
          p.y = p.y + Math.sin(t * 0.002 + p.phase) * waveAmp * step;
          if (p.y < 10) p.y = 88;
          if (p.y > 104) p.y = 14;
        }
        ctx.fillStyle = activeView.color;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(px, py, variant === 'compact' ? 1.5 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (activeView.id === 'hyp' || activeView.id === 'obs') {
        ctx.strokeStyle = activeView.color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.42, height * 0.28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (activeView.id === 'dispatch') {
        ctx.save();
        ctx.strokeStyle = '#93C5FD';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(width * 0.16, height * 0.58);
        ctx.lineTo(width * 0.48, height * 0.42);
        ctx.lineTo(width * 0.8, height * 0.28);
        ctx.stroke();
        ctx.setLineDash([]);
        for (const [wx, wy] of [
          [width * 0.16, height * 0.58],
          [width * 0.8, height * 0.28],
        ]) {
          ctx.fillStyle = '#60A5FA';
          ctx.beginPath();
          ctx.arc(wx, wy, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
          ctx.beginPath();
          ctx.arc(wx, wy, 7.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Vessel marker
      ctx.fillStyle = '#F5F5F7';
      ctx.fillRect(width * 0.46, height * 0.42, 20, 6);
      ctx.fillStyle = activeView.color;
      ctx.fillRect(width * 0.49, height * 0.35, 8, 5);

      if (advance) {
        rafId = requestAnimationFrame((nextT) => drawFrame(nextT, true));
      }
    };

    // Always render a crisp frame immediately; continue looping only when live, visible, and motion-permitted
    drawFrame(performance.now(), shouldAnimate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeView, isActive, isVisible, variant]);

  const visibleViews =
    variant === 'compact' ? AAVARTA_VIEWS.filter((v) => v.featured) : AAVARTA_VIEWS;

  return (
    <div
      ref={stageRef}
      className={`preview-stage ${variant === 'compact' ? 'preview-stage-compact' : ''} ${
        isActive ? 'is-live' : ''
      }`}
    >
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Eye size={13} aria-hidden="true" />
          <span>
            {variant === 'compact'
              ? 'GPU Drift Observatory (262K)'
              : 'Interactive Drift Observatory (262,144 GPU particles prototype)'}
          </span>
        </span>
        <LiveStatusButton variant={variant} isActive={isActive} onToggleActive={onToggleActive} />
      </div>

      <canvas
        ref={canvasRef}
        width={variant === 'compact' ? 360 : 520}
        height={variant === 'compact' ? 68 : 136}
        aria-hidden="true"
        className={`preview-aavarta-canvas ${
          variant === 'compact' ? 'preview-aavarta-canvas-compact' : ''
        }`}
      />

      <div className="preview-chip-row">
        {visibleViews.map((view) => (
          <button
            key={view.id}
            type="button"
            aria-pressed={activeView.id === view.id}
            onClick={() => {
              onActivate?.();
              setActiveView(view);
            }}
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
  {
    id: 'pothole',
    shortLabel: 'Potholes',
    label: 'Road Potholes',
    output: 'Hazard Triage',
    stage: 'Surface fracture & road hazard triage',
  },
  {
    id: 'waste',
    shortLabel: 'Waste',
    label: 'Waste Accumulation',
    output: 'Zone Log',
    stage: 'Illegal dumping detection & zone log',
  },
  {
    id: 'water',
    shortLabel: 'Water',
    label: 'Water Pollution',
    output: 'Turbidity Alert',
    stage: 'Surface runoff & turbidity analysis',
  },
] as const;

const EarthLensPreview: React.FC<SubPreviewProps> = ({
  variant,
  isActive,
  onActivate,
  onToggleActive,
}) => {
  const [target, setTarget] = useState<(typeof EARTH_TARGETS)[number]>(EARTH_TARGETS[0]);

  return (
    <div
      className={`preview-stage ${variant === 'compact' ? 'preview-stage-compact' : ''} ${
        isActive ? 'is-live' : ''
      }`}
    >
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Layers size={13} aria-hidden="true" />
          <span>Multimodal Civic Issue Detection</span>
        </span>
        <LiveStatusButton variant={variant} isActive={isActive} onToggleActive={onToggleActive} />
      </div>

      <div className="preview-pipeline-box">
        <div className="preview-pipeline-step">Sensor Feed</div>
        <span aria-hidden="true">→</span>
        <div className="preview-pipeline-step active">
          {variant === 'compact' ? target.shortLabel : target.label}
        </div>
        <span aria-hidden="true">→</span>
        <div className="preview-pipeline-step">{target.output}</div>
      </div>

      <p className="preview-stage-caption">{target.stage}</p>

      <div className="preview-chip-row">
        {EARTH_TARGETS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={target.id === item.id}
            onClick={() => {
              onActivate?.();
              setTarget(item);
            }}
            className={`preview-chip ${target.id === item.id ? 'active' : ''}`}
          >
            {variant === 'compact' ? item.shortLabel : item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const HealthGridPreview: React.FC<SubPreviewProps> = ({
  variant,
  isActive,
  onActivate,
  onToggleActive,
}) => {
  const [mode, setMode] = useState<'raw' | 'synthetic'>('synthetic');

  return (
    <div
      className={`preview-stage ${variant === 'compact' ? 'preview-stage-compact' : ''} ${
        isActive ? 'is-live' : ''
      }`}
    >
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Activity size={13} aria-hidden="true" />
          <span>Privacy Cohort Pipeline</span>
        </span>
        <LiveStatusButton variant={variant} isActive={isActive} onToggleActive={onToggleActive} />
      </div>

      {variant === 'compact' ? (
        <div className="preview-record-box">
          <span className="preview-record-badge">
            {mode === 'raw' ? 'PII Boundary Locked' : 'Synthetic Cohort Validated'}
          </span>
          <code className="preview-record-sample">
            {mode === 'raw'
              ? 'id: [REDACTED] · mrn: **** · isolated'
              : 'cohort: SYN-4092 · age: 40-44 · safe'}
          </code>
        </div>
      ) : (
        <>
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
        </>
      )}

      <div className="preview-chip-row">
        <button
          type="button"
          aria-pressed={mode === 'raw'}
          onClick={() => {
            onActivate?.();
            setMode('raw');
          }}
          className={`preview-chip ${mode === 'raw' ? 'active' : ''}`}
        >
          Source Boundary
        </button>
        <button
          type="button"
          aria-pressed={mode === 'synthetic'}
          onClick={() => {
            onActivate?.();
            setMode('synthetic');
          }}
          className={`preview-chip ${mode === 'synthetic' ? 'active' : ''}`}
        >
          Synthetic Output
        </button>
      </div>
    </div>
  );
};

const GhostQueuePreview: React.FC<SubPreviewProps> = ({
  variant,
  isActive,
  onActivate,
  onToggleActive,
}) => {
  const [queue, setQueue] = useState({ serving: 4, lastToken: 7 });
  const { serving, lastToken } = queue;

  return (
    <div
      className={`preview-stage ${variant === 'compact' ? 'preview-stage-compact' : ''} ${
        isActive ? 'is-live' : ''
      }`}
    >
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <Users size={13} aria-hidden="true" />
          <span>{variant === 'compact' ? 'Live Turn Sync' : 'Live Turn Synchronization Preview'}</span>
        </span>
        <LiveStatusButton variant={variant} isActive={isActive} onToggleActive={onToggleActive} />
      </div>

      <div className="preview-queue-row">
        <div className="preview-queue-stat">
          <span>Serving</span>
          <strong>#{String(serving).padStart(2, '0')}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Waiting</span>
          <strong>{Math.max(0, lastToken - serving)}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Latest</span>
          <strong>#{String(lastToken).padStart(2, '0')}</strong>
        </div>
      </div>

      <div className="preview-chip-row">
        <button
          type="button"
          onClick={() => {
            onActivate?.();
            setQueue((prev) =>
              prev.lastToken < 99
                ? { ...prev, lastToken: prev.lastToken + 1 }
                : { serving: 1, lastToken: 2 }
            );
          }}
          className="preview-chip"
        >
          + Virtual Token
        </button>
        <button
          type="button"
          disabled={serving >= lastToken}
          onClick={() => {
            onActivate?.();
            setQueue((prev) =>
              prev.serving < prev.lastToken ? { ...prev, serving: prev.serving + 1 } : prev
            );
          }}
          className="preview-chip active"
        >
          Serve Next
        </button>
      </div>
    </div>
  );
};

const FinTeensPreview: React.FC<SubPreviewProps> = ({
  variant,
  isActive,
  onActivate,
  onToggleActive,
}) => {
  const [monthly, setMonthly] = useState(50);
  const [years, setYears] = useState(10);
  const monthlyId = useId();
  const yearsId = useId();
  const rate = 0.08 / 12;
  const months = years * 12;
  const futureValue = Math.round(monthly * ((Math.pow(1 + rate, months) - 1) / rate));
  const contributed = monthly * months;

  const monthlyPct = ((monthly - 10) / (200 - 10)) * 100;
  const yearsPct = ((years - 2) / (25 - 2)) * 100;

  return (
    <div
      className={`preview-stage ${variant === 'compact' ? 'preview-stage-compact' : ''} ${
        isActive ? 'is-live' : ''
      }`}
    >
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          <span>
            {variant === 'compact'
              ? 'Compounding Sandbox · 8% APY'
              : 'Compounding Interactive Preview (8% annual example)'}
          </span>
        </span>
        <LiveStatusButton variant={variant} isActive={isActive} onToggleActive={onToggleActive} />
      </div>

      <div className="preview-queue-row">
        <div className="preview-queue-stat">
          <span>Monthly</span>
          <strong>${monthly}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Saved</span>
          <strong>${contributed.toLocaleString()}</strong>
        </div>
        <div className="preview-queue-stat">
          <span>Value ({years}y)</span>
          <strong>${futureValue.toLocaleString()}</strong>
        </div>
      </div>

      <div className="preview-slider-row">
        <label htmlFor={monthlyId}>
          <span>Monthly: ${monthly}</span>
          <input
            id={monthlyId}
            type="range"
            min={10}
            max={200}
            step={10}
            value={monthly}
            aria-valuetext={`$${monthly} per month`}
            style={{ '--slider-progress': `${monthlyPct}%` } as React.CSSProperties}
            onPointerDown={() => onActivate?.()}
            onFocus={() => onActivate?.()}
            onChange={(e) => {
              onActivate?.();
              setMonthly(Number(e.target.value));
            }}
          />
        </label>
        <label htmlFor={yearsId}>
          <span>Years: {years}</span>
          <input
            id={yearsId}
            type="range"
            min={2}
            max={25}
            step={1}
            value={years}
            aria-valuetext={`${years} years`}
            style={{ '--slider-progress': `${yearsPct}%` } as React.CSSProperties}
            onPointerDown={() => onActivate?.()}
            onFocus={() => onActivate?.()}
            onChange={(e) => {
              onActivate?.();
              setYears(Number(e.target.value));
            }}
          />
        </label>
      </div>
    </div>
  );
};

const KavachaPreview: React.FC<SubPreviewProps> = ({
  variant,
  isActive,
  onActivate,
  onToggleActive,
}) => {
  const [enforced, setEnforced] = useState(false);

  return (
    <div
      className={`preview-stage ${variant === 'compact' ? 'preview-stage-compact' : ''} ${
        isActive ? 'is-live' : ''
      }`}
    >
      <div className="preview-stage-top">
        <span className="preview-stage-label">
          {enforced ? (
            <ShieldCheck size={13} aria-hidden="true" />
          ) : (
            <ShieldAlert size={13} aria-hidden="true" />
          )}
          <span>{variant === 'compact' ? 'Kernel SOC Gate' : 'Linux SOC Human-in-the-Loop Defense Flow'}</span>
        </span>
        <LiveStatusButton variant={variant} isActive={isActive} onToggleActive={onToggleActive} />
      </div>

      <div className="preview-pipeline-box">
        {variant === 'dialog' && (
          <>
            <div className="preview-pipeline-step">Detect Threat</div>
            <span aria-hidden="true">→</span>
          </>
        )}
        <div className="preview-pipeline-step">
          {variant === 'compact' ? 'Detect → Fix' : 'Reversible Fix'}
        </div>
        <span aria-hidden="true">→</span>
        <div className={`preview-pipeline-step ${!enforced ? 'active' : ''}`}>Human Gate</div>
        <span aria-hidden="true">→</span>
        <div className={`preview-pipeline-step ${enforced ? 'active' : ''}`}>Kernel Enforce</div>
      </div>

      <p className="preview-stage-caption">
        {enforced
          ? 'Approved: smallest reversible rule active in kernel.'
          : 'Paused before enforce: awaiting human confirmation.'}
      </p>

      <div className="preview-chip-row">
        <button
          type="button"
          aria-pressed={enforced}
          onClick={() => {
            onActivate?.();
            setEnforced(true);
          }}
          className={`preview-chip ${enforced ? 'active' : ''}`}
        >
          Approve &amp; Enforce
        </button>
        <button
          type="button"
          aria-pressed={!enforced}
          onClick={() => {
            onActivate?.();
            setEnforced(false);
          }}
          className={`preview-chip ${!enforced ? 'active' : ''}`}
        >
          Revert Action
        </button>
      </div>
    </div>
  );
};

export const ProjectPreviewStage: React.FC<ProjectPreviewStageProps> = ({
  projectId,
  variant = 'dialog',
  isActive = true,
  onActivate,
  onToggleActive,
}) => {
  const props: SubPreviewProps = { variant, isActive, onActivate, onToggleActive };
  if (projectId === 'aavarta') return <AavartaPreview {...props} />;
  if (projectId === 'earth-lens') return <EarthLensPreview {...props} />;
  if (projectId === 'healthgrid') return <HealthGridPreview {...props} />;
  if (projectId === 'ghost-queue') return <GhostQueuePreview {...props} />;
  if (projectId === 'finteens') return <FinTeensPreview {...props} />;
  if (projectId === 'kavacha') return <KavachaPreview {...props} />;
  return null;
};
