import React from 'react';

interface EducationPlaceSketchProps {
  phaseId: string;
}

/**
 * Handcrafted architectural pen-and-ink elevation sketches for the Academics book:
 * - Geetha High School (Classes 1–10): classic twin-wing school block with courtyard & flag
 * - Vertex Junior College (Classes 11–12): modern multi-story academic block
 * - 2026–29 Runway: isometric systems & AI lab blueprint
 */
export const EducationPlaceSketch: React.FC<EducationPlaceSketchProps> = ({ phaseId }) => {
  if (phaseId === 'school-1-10') {
    return (
      <figure className="edu-place-sketch-frame" aria-label="Architectural sketch of Geetha High School block">
        <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
          {/* Subtle paper drafting horizon */}
          <line x1="16" y1="106" x2="304" y2="106" stroke="#141414" strokeWidth="1.4" />
          <line x1="28" y1="112" x2="292" y2="112" stroke="#141414" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.45" />

          {/* Courtyard trees (left & right) */}
          <path d="M36 106 V86 M36 86 C26 86 22 76 28 70 C24 62 34 54 42 60 C50 56 56 66 50 74 C54 80 46 86 36 86 Z" fill="#FAF7F0" stroke="#141414" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M284 106 V88 M284 88 C275 88 272 79 278 73 C276 66 284 60 291 65 C298 63 302 72 296 79 C299 84 292 88 284 88 Z" fill="#FAF7F0" stroke="#141414" strokeWidth="1.3" strokeLinejoin="round" />

          {/* Left classroom wing */}
          <rect x="58" y="54" width="68" height="52" fill="#FAF7F0" stroke="#141414" strokeWidth="1.5" />
          <path d="M54 54 L64 42 H126 V54 Z" fill="#FF4D1A" fillOpacity="0.16" stroke="#141414" strokeWidth="1.3" />
          {/* Left wing windows (2 rows x 3) */}
          <g fill="#F3EFE6" stroke="#141414" strokeWidth="1.15">
            <rect x="66" y="62" width="12" height="14" />
            <rect x="85" y="62" width="12" height="14" />
            <rect x="104" y="62" width="12" height="14" />
            <rect x="66" y="83" width="12" height="14" />
            <rect x="85" y="83" width="12" height="14" />
            <rect x="104" y="83" width="12" height="14" />
          </g>

          {/* Right classroom wing */}
          <rect x="194" y="54" width="68" height="52" fill="#FAF7F0" stroke="#141414" strokeWidth="1.5" />
          <path d="M194 54 V42 H256 L266 54 Z" fill="#FF4D1A" fillOpacity="0.16" stroke="#141414" strokeWidth="1.3" />
          <g fill="#F3EFE6" stroke="#141414" strokeWidth="1.15">
            <rect x="204" y="62" width="12" height="14" />
            <rect x="223" y="62" width="12" height="14" />
            <rect x="242" y="62" width="12" height="14" />
            <rect x="204" y="83" width="12" height="14" />
            <rect x="223" y="83" width="12" height="14" />
            <rect x="242" y="83" width="12" height="14" />
          </g>

          {/* Central school portico + pediment */}
          <rect x="126" y="42" width="68" height="64" fill="#FFFDF9" stroke="#141414" strokeWidth="1.6" />
          <polygon points="120,42 160,20 200,42" fill="#FF4D1A" fillOpacity="0.88" stroke="#141414" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Clock / crest medallion */}
          <circle cx="160" cy="34" r="5" fill="#FAF7F0" stroke="#141414" strokeWidth="1.2" />
          {/* School signboard band */}
          <rect x="133" y="48" width="54" height="10" fill="#141414" rx="1.5" />
          <line x1="140" y1="53" x2="180" y2="53" stroke="#FAF7F0" strokeWidth="1.4" strokeDasharray="8 3" />
          {/* Arched main entrance & steps */}
          <path d="M147 106 V78 A13 13 0 0 1 173 78 V106 Z" fill="#F3EFE6" stroke="#141414" strokeWidth="1.4" />
          <line x1="160" y1="65" x2="160" y2="106" stroke="#141414" strokeWidth="1" />
          <line x1="140" y1="102" x2="180" y2="102" stroke="#141414" strokeWidth="1.1" />

          {/* Flagstaff above pediment */}
          <line x1="160" y1="20" x2="160" y2="6" stroke="#141414" strokeWidth="1.3" />
          <path d="M160 7 L174 10.5 L160 14 Z" fill="#FF4D1A" stroke="#141414" strokeWidth="0.9" />
        </svg>
        <figcaption className="edu-place-sketch-caption">
          <span>FIG 01 · GEETHA HIGH SCHOOL BLOCK</span>
          <span>CLASSES 1–10</span>
        </figcaption>
      </figure>
    );
  }

  if (phaseId === 'inter-11-12') {
    return (
      <figure className="edu-place-sketch-frame" aria-label="Architectural sketch of Vertex Junior College block">
        <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
          {/* Subtle architectural ground line */}
          <line x1="16" y1="106" x2="304" y2="106" stroke="#141414" strokeWidth="1.4" />
          <line x1="36" y1="112" x2="284" y2="112" stroke="#141414" strokeWidth="0.7" strokeDasharray="2 4" opacity="0.45" />

          {/* Background side annex */}
          <rect x="40" y="50" width="56" height="56" fill="#F3EFE6" stroke="#141414" strokeWidth="1.4" />
          <line x1="40" y1="66" x2="96" y2="66" stroke="#141414" strokeWidth="1" />
          <line x1="40" y1="84" x2="96" y2="84" stroke="#141414" strokeWidth="1" />
          <g fill="#FAF7F0" stroke="#141414" strokeWidth="1">
            <rect x="48" y="55" width="16" height="7" />
            <rect x="70" y="55" width="18" height="7" />
            <rect x="48" y="72" width="16" height="7" />
            <rect x="70" y="72" width="18" height="7" />
            <rect x="48" y="90" width="16" height="7" />
            <rect x="70" y="90" width="18" height="7" />
          </g>

          {/* Main modern multi-story Vertex Junior College academic block */}
          <rect x="96" y="24" width="144" height="82" fill="#FFFDF9" stroke="#141414" strokeWidth="1.6" />
          {/* Rooftop parapet & orange architectural accent fascia */}
          <rect x="92" y="18" width="152" height="8" fill="#141414" rx="1" />
          <rect x="96" y="26" width="144" height="7" fill="#FF4D1A" />

          {/* 3 floors of wide lecture-hall glass bays */}
          <g fill="#F3EFE6" stroke="#141414" strokeWidth="1.15">
            <rect x="106" y="40" width="24" height="14" />
            <rect x="138" y="40" width="24" height="14" />
            <rect x="174" y="40" width="24" height="14" />
            <rect x="206" y="40" width="24" height="14" />

            <rect x="106" y="61" width="24" height="14" />
            <rect x="138" y="61" width="24" height="14" />
            <rect x="174" y="61" width="24" height="14" />
            <rect x="206" y="61" width="24" height="14" />
          </g>

          {/* Vertical structural concrete fin */}
          <line x1="168" y1="33" x2="168" y2="82" stroke="#141414" strokeWidth="1.5" />

          {/* Cantilevered ground-floor entrance canopy + glass lobby */}
          <rect x="128" y="81" width="80" height="5" fill="#141414" />
          <rect x="138" y="86" width="60" height="20" fill="#F3EFE6" stroke="#141414" strokeWidth="1.3" />
          <line x1="158" y1="86" x2="158" y2="106" stroke="#141414" strokeWidth="1.1" />
          <line x1="178" y1="86" x2="178" y2="106" stroke="#141414" strokeWidth="1.1" />

          {/* Minimalist right courtyard wing & tree */}
          <rect x="240" y="64" width="32" height="42" fill="#F3EFE6" stroke="#141414" strokeWidth="1.4" />
          <rect x="248" y="72" width="16" height="10" fill="#FAF7F0" stroke="#141414" strokeWidth="1" />
          <rect x="248" y="88" width="16" height="10" fill="#FAF7F0" stroke="#141414" strokeWidth="1" />
          <path d="M288 106 V86 M288 86 C280 86 278 76 284 70 C288 64 296 66 297 74 C302 79 296 86 288 86 Z" fill="#FAF7F0" stroke="#141414" strokeWidth="1.25" />
        </svg>
        <figcaption className="edu-place-sketch-caption">
          <span>FIG 02 · VERTEX JUNIOR COLLEGE BLOCK</span>
          <span>CLASSES 11–12</span>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="edu-place-sketch-frame" aria-label="Systems and AI engineering lab schematic">
      <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
        <line x1="20" y1="104" x2="300" y2="104" stroke="#141414" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.4" />
        {/* Isometric compute block */}
        <polygon points="96,42 150,20 204,42 150,64" fill="#FF4D1A" fillOpacity="0.16" stroke="#141414" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="96,42 150,64 150,96 96,74" fill="#FFFDF9" stroke="#141414" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="204,42 150,64 150,96 204,74" fill="#F3EFE6" stroke="#141414" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Data trajectory arc to 2029 */}
        <path d="M44 92 Q 112 34, 150 42 T 274 28" fill="none" stroke="#FF4D1A" strokeWidth="1.8" strokeDasharray="5 3" />
        <circle cx="44" cy="92" r="4" fill="#141414" />
        <circle cx="150" cy="42" r="4.5" fill="#FF4D1A" stroke="#141414" strokeWidth="1.2" />
        <circle cx="274" cy="28" r="5" fill="#FF4D1A" stroke="#141414" strokeWidth="1.3" />
        <text x="242" y="20" fill="#141414" fontSize="9.5" fontWeight="800" fontFamily="ui-monospace, monospace">2029</text>
      </svg>
      <figcaption className="edu-place-sketch-caption">
        <span>FIG 04 · SYSTEMS &amp; AI CAPSTONE LAB</span>
        <span>2026–2029</span>
      </figcaption>
    </figure>
  );
};
