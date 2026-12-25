import React from 'react';
import { KSLogo } from '../common/KSLogo';
import { HeroEditionId } from './heroEditionsModel';

interface HeroCenterEmblemProps {
  editionId: HeroEditionId;
  isPressing: boolean;
  isSnapping: boolean;
  onActivate: () => void;
  ariaLabel: string;
}

const APERTURE_TICKS = Array.from({ length: 60 }, (_, i) => {
  const angleDeg = i * 6;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const isMajor = i % 5 === 0;
  const rOuter = 67.5;
  const rInner = isMajor ? 58.5 : 63.2;
  return {
    key: i,
    isMajor,
    x1: (100 + Math.cos(rad) * rInner).toFixed(2),
    y1: (100 + Math.sin(rad) * rInner).toFixed(2),
    x2: (100 + Math.cos(rad) * rOuter).toFixed(2),
    y2: (100 + Math.sin(rad) * rOuter).toFixed(2),
  };
});

const APERTURE_BLADES = [0, 60, 120, 180, 240, 300];

/**
 * Bold, iconic geometric emblems sized and weighted to balance the chunky
 * molded letter tiles — zero spindly wireframes or cartoon borders.
 */
export const HeroCenterEmblem: React.FC<HeroCenterEmblemProps> = ({
  editionId,
  isPressing,
  isSnapping,
  onActivate,
  ariaLabel,
}) => {
  return (
    <div className="hero-emblem-wrap">
      <button
        type="button"
        onClick={onActivate}
        aria-label={ariaLabel}
        className={`hero-emblem-btn emblem-${editionId} ${isPressing ? 'is-pressing' : ''} ${
          isSnapping ? 'is-snapping' : ''
        }`}
      >
        {editionId === 'ink-plate' && (
          /* Open Hairline Architectural Gyroscope Framing the Real KS Monogram (No solid box/circle) */
          <span className="hero-ks-gyro" aria-hidden="true">
            <svg
              viewBox="0 0 180 180"
              className="hero-ks-gyro-rings"
              fill="none"
            >
              {/* Outer broken drafting compass arcs */}
              <g className="hero-gyro-outer" style={{ transformOrigin: '90px 90px' }}>
                <path d="M90 12 A78 78 0 0 1 154 45" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
                <path d="M168 90 A78 78 0 0 1 135 154" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
                <path d="M90 168 A78 78 0 0 1 26 135" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
                <path d="M12 90 A78 78 0 0 1 45 26" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
                {/* Cardinal precision needle ticks */}
                <line x1="90" y1="4" x2="90" y2="20" stroke="#FF4D1A" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="90" y1="160" x2="90" y2="176" stroke="#FF4D1A" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="4" y1="90" x2="20" y2="90" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
                <line x1="160" y1="90" x2="176" y2="90" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
              </g>

              {/* Inner dashed orbital ring + vermilion accent diamonds */}
              <g className="hero-gyro-inner" style={{ transformOrigin: '90px 90px' }}>
                <circle
                  cx="90"
                  cy="90"
                  r="62"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeDasharray="3 5"
                  opacity="0.58"
                />
                <polygon points="90,23 94,28 90,33 86,28" fill="#FF4D1A" />
                <polygon points="90,147 94,152 90,157 86,152" fill="#FF4D1A" />
              </g>
            </svg>
            <KSLogo className="hero-ks-gyro-logo" color="#141414" />
          </span>
        )}

        {editionId === 'origami-fold' && (
          /* Bold Architectural Exhibition Layers Mark (bare, no circle/box) */
          <svg viewBox="0 0 64 64" className="hero-emblem-glyph" fill="none" aria-hidden="true">
            <rect
              x="10"
              y="10"
              width="26"
              height="26"
              rx="6"
              fill="currentColor"
              opacity="0.28"
            />
            <rect
              x="19"
              y="19"
              width="26"
              height="26"
              rx="6"
              fill="currentColor"
              opacity="0.58"
            />
            <rect
              x="28"
              y="28"
              width="26"
              height="26"
              rx="6"
              fill="currentColor"
            />
          </svg>
        )}

        {editionId === 'shutter-snap' && (
          /* Bold Sculpted Geometric Developer </> Mark (bare, no circle/box) */
          <svg viewBox="0 0 64 64" className="hero-emblem-glyph" fill="none" aria-hidden="true">
            <path
              d="M22 18 L8 32 L22 46"
              stroke="currentColor"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M42 18 L56 32 L42 46"
              stroke="currentColor"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M36 13 L28 51"
              stroke="#FF4D1A"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </svg>
        )}

        {editionId === 'gravity-typeset' && (
          /* Precision Technical Camera Aperture Schematic (Drafting Line-Art) */
          <svg
            viewBox="0 0 200 200"
            className="hero-emblem-aperture"
            fill="none"
            aria-hidden="true"
          >
            {/* 4 Architectural Corner Viewfinder Brackets */}
            <path d="M12 28 V12 H28" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" opacity="0.82" />
            <path d="M172 12 H188 V28" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" opacity="0.82" />
            <path d="M12 172 V188 H28" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" opacity="0.82" />
            <path d="M188 172 V188 H172" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" opacity="0.82" />

            {/* Cardinal Axis Ticks */}
            <line x1="100" y1="6" x2="100" y2="18" stroke="currentColor" strokeWidth="1.2" opacity="0.72" />
            <line x1="100" y1="182" x2="100" y2="194" stroke="currentColor" strokeWidth="1.2" opacity="0.72" />
            <line x1="6" y1="100" x2="18" y2="100" stroke="currentColor" strokeWidth="1.2" opacity="0.72" />
            <line x1="182" y1="100" x2="194" y2="100" stroke="currentColor" strokeWidth="1.2" opacity="0.72" />

            {/* Outer Precision Rotation Arcs with Directional Arrows */}
            <g className="hero-aperture-arcs" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" opacity="0.82">
              {/* Top-Right Arc */}
              <path d="M104 12 A88 88 0 0 1 156 32" />
              <path d="M150 26 L156.5 32.5 L148.5 34.5" />
              {/* Right Arc */}
              <path d="M174 52 A88 88 0 0 1 174 148" />
              <path d="M178.5 141.5 L174 149 L169.5 141.5" />
              {/* Bottom-Left Arc */}
              <path d="M96 188 A88 88 0 0 1 44 168" />
              <path d="M50 174 L43.5 167.5 L51.5 165.5" />
              {/* Left Arc */}
              <path d="M26 148 A88 88 0 0 1 26 52" />
              <path d="M21.5 58.5 L26 51 L30.5 58.5" />
            </g>

            {/* Concentric Knurled & Calibrated Lens Barrel Rings */}
            <circle cx="100" cy="100" r="76" stroke="currentColor" strokeWidth="2.1" />
            <circle cx="100" cy="100" r="73" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2.4" opacity="0.7" />
            <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1.1" opacity="0.85" />
            <circle cx="100" cy="100" r="56.5" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="53.5" stroke="currentColor" strokeWidth="0.9" opacity="0.75" />
            <circle cx="100" cy="100" r="50.5" stroke="currentColor" strokeWidth="1.6" />

            {/* 60 Precision Degree Scale Ticks */}
            <g stroke="currentColor" strokeLinecap="round">
              {APERTURE_TICKS.map((t) => (
                <line
                  key={t.key}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  strokeWidth={t.isMajor ? '1.8' : '0.95'}
                  opacity={t.isMajor ? '0.92' : '0.68'}
                />
              ))}
            </g>

            {/* 6 Curved Interlocking Mechanical Aperture Blades */}
            <defs>
              <clipPath id="creator-iris-clip">
                <circle cx="100" cy="100" r="50" />
              </clipPath>
            </defs>
            <g
              clipPath="url(#creator-iris-clip)"
              className="hero-aperture-blades"
              style={{ transformOrigin: '100px 100px' }}
            >
              {APERTURE_BLADES.map((deg) => (
                <path
                  key={deg}
                  d="M100 49 Q84 74 84 106"
                  transform={`rotate(${deg} 100 100)`}
                  stroke="currentColor"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                />
              ))}
            </g>
          </svg>
        )}
      </button>
    </div>
  );
};
