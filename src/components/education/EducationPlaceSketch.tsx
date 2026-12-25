import React from 'react';

interface EducationPlaceSketchProps {
  phaseId: string;
  activeTrackId?: string;
}

/**
 * Handcrafted architectural & technical pen-and-ink sketches for the Academics book:
 * - Geetha High School (Classes 1–10): classic twin-wing school block with courtyard & flag
 * - Vertex Junior College (Classes 11–12): modern multi-story academic block
 * - 2026–29 Runway: dynamic track-specific engineering schematics that swap live as you select each track
 */
export const EducationPlaceSketch: React.FC<EducationPlaceSketchProps> = ({
  phaseId,
  activeTrackId,
}) => {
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

  // Chapter 04 (2026–29): Track-specific pen-and-ink engineering schematics
  if (activeTrackId === 'y4-edge') {
    return (
      <figure
        key="sketch-edge"
        className="edu-place-sketch-frame is-sketch-swap"
        aria-label="Kavacha Linux Edge Defense schematic"
      >
        <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
          {/* Perimeter dashed defense boundary */}
          <rect x="22" y="14" width="276" height="94" rx="8" fill="none" stroke="#141414" strokeWidth="1.1" strokeDasharray="4 4" opacity="0.45" />

          {/* Left: Linux Edge / Raspberry Pi board */}
          <rect x="38" y="32" width="84" height="58" rx="5" fill="#FFFDF9" stroke="#141414" strokeWidth="1.5" />
          {/* GPIO header pins */}
          <g fill="#141414">
            <rect x="46" y="37" width="4" height="4" />
            <rect x="54" y="37" width="4" height="4" />
            <rect x="62" y="37" width="4" height="4" />
            <rect x="70" y="37" width="4" height="4" />
            <rect x="78" y="37" width="4" height="4" />
            <rect x="86" y="37" width="4" height="4" />
          </g>
          {/* SoC chip */}
          <rect x="62" y="50" width="28" height="24" rx="2" fill="#F3EFE6" stroke="#141414" strokeWidth="1.3" />
          <rect x="69" y="56" width="14" height="12" fill="#FF4D1A" fillOpacity="0.85" />
          {/* Ethernet/USB ports */}
          <rect x="114" y="44" width="12" height="14" fill="#F3EFE6" stroke="#141414" strokeWidth="1.2" />
          <rect x="114" y="64" width="12" height="14" fill="#F3EFE6" stroke="#141414" strokeWidth="1.2" />

          {/* Center: Kavacha Shield Containment Gate */}
          <line x1="126" y1="61" x2="146" y2="61" stroke="#FF4D1A" strokeWidth="1.6" strokeDasharray="3 2" />
          <path
            d="M170 28 L194 37 V58 C194 75 182 86 170 93 C158 86 146 75 146 58 V37 Z"
            fill="#FF4D1A"
            fillOpacity="0.16"
            stroke="#141414"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M161 59 L167 66 L181 51" fill="none" stroke="#FF4D1A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

          {/* Right: Tamper-evident SHA-256 Ledger Chain */}
          <line x1="194" y1="61" x2="212" y2="61" stroke="#141414" strokeWidth="1.4" />
          <g fill="#FFFDF9" stroke="#141414" strokeWidth="1.35">
            <rect x="212" y="28" width="68" height="18" rx="3" />
            <rect x="212" y="52" width="68" height="18" rx="3" />
            <rect x="212" y="76" width="68" height="18" rx="3" />
          </g>
          <line x1="246" y1="46" x2="246" y2="52" stroke="#FF4D1A" strokeWidth="1.5" />
          <line x1="246" y1="70" x2="246" y2="76" stroke="#FF4D1A" strokeWidth="1.5" />
          <text x="246" y="40" textAnchor="middle" fill="#141414" fontSize="7.5" fontWeight="800" fontFamily="ui-monospace, monospace">NFTABLES</text>
          <text x="246" y="64" textAnchor="middle" fill="#FF4D1A" fontSize="7.5" fontWeight="800" fontFamily="ui-monospace, monospace">TTL ROLLBACK</text>
          <text x="246" y="88" textAnchor="middle" fill="#141414" fontSize="7.5" fontWeight="800" fontFamily="ui-monospace, monospace">SHA-256 LOG</text>
        </svg>
        <figcaption className="edu-place-sketch-caption">
          <span>FIG 04B · KAVACHA LINUX EDGE SOC</span>
          <span>HOST DEFENSE</span>
        </figcaption>
      </figure>
    );
  }

  if (activeTrackId === 'y4-gpu') {
    return (
      <figure
        key="sketch-gpu"
        className="edu-place-sketch-frame is-sketch-swap"
        aria-label="Aavarta 262K GPU coastal drift simulation schematic"
      >
        <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
          {/* Outer instrumentation frame */}
          <rect x="20" y="14" width="280" height="96" rx="7" fill="#FFFDF9" stroke="#141414" strokeWidth="1.45" />

          {/* Left: WebGL2 / GLSL GPU Compute Chip */}
          <rect x="32" y="34" width="54" height="54" rx="5" fill="#F3EFE6" stroke="#141414" strokeWidth="1.4" />
          <rect x="42" y="44" width="34" height="34" rx="3" fill="#141414" />
          <text x="59" y="64" textAnchor="middle" fill="#FAF7F0" fontSize="8.5" fontWeight="800" fontFamily="ui-monospace, monospace">
            GPU
          </text>
          {/* Chip pins (top/bottom/left) */}
          <g stroke="#141414" strokeWidth="1.3" strokeLinecap="round">
            <line x1="44" y1="28" x2="44" y2="34" />
            <line x1="54" y1="28" x2="54" y2="34" />
            <line x1="64" y1="28" x2="64" y2="34" />
            <line x1="74" y1="28" x2="74" y2="34" />
            <line x1="44" y1="88" x2="44" y2="94" />
            <line x1="54" y1="88" x2="54" y2="94" />
            <line x1="64" y1="88" x2="64" y2="94" />
            <line x1="74" y1="88" x2="74" y2="94" />
          </g>

          {/* 3 parallel shader pass buses from GPU to Radar Scope */}
          <g stroke="#FF4D1A" strokeWidth="1.4" strokeDasharray="3 2">
            <line x1="86" y1="48" x2="118" y2="48" />
            <line x1="86" y1="61" x2="114" y2="61" />
            <line x1="86" y1="74" x2="118" y2="74" />
          </g>

          {/* Center: Precision Circular Ocean-Flow Radar Scope */}
          <circle cx="158" cy="61" r="38" fill="#F6F2E9" stroke="#141414" strokeWidth="1.5" />
          <circle cx="158" cy="61" r="26" fill="none" stroke="#141414" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.55" />
          <circle cx="158" cy="61" r="14" fill="#FF4D1A" fillOpacity="0.14" stroke="#FF4D1A" strokeWidth="1.2" />
          {/* Crosshairs */}
          <line x1="120" y1="61" x2="196" y2="61" stroke="#141414" strokeWidth="0.7" opacity="0.3" />
          <line x1="158" y1="23" x2="158" y2="99" stroke="#141414" strokeWidth="0.7" opacity="0.3" />
          {/* Crisp swirling gyre flow arcs + convergence beacon */}
          <path d="M132 54 C142 36, 174 36, 182 54" fill="none" stroke="#FF4D1A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M184 68 C174 86, 142 86, 134 68" fill="none" stroke="#141414" strokeWidth="1.45" strokeLinecap="round" />
          <path d="M144 62 C148 50, 168 50, 172 62" fill="none" stroke="#FF4D1A" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="158" cy="61" r="3.6" fill="#FF4D1A" stroke="#141414" strokeWidth="1" />

          {/* Right: Multi-Pass Observability Telemetry Panel */}
          <line x1="196" y1="61" x2="210" y2="61" stroke="#141414" strokeWidth="1.3" />
          <rect x="210" y="26" width="78" height="72" rx="5" fill="#F3EFE6" stroke="#141414" strokeWidth="1.35" />
          <text x="218" y="38" fill="#141414" fontSize="7" fontWeight="800" fontFamily="ui-monospace, monospace">PASSES</text>
          {/* 3 telemetry load bars */}
          <rect x="218" y="44" width="62" height="6" rx="2" fill="#FFFDF9" stroke="#141414" strokeWidth="0.9" />
          <rect x="218" y="44" width="46" height="6" rx="2" fill="#FF4D1A" />
          <rect x="218" y="55" width="62" height="6" rx="2" fill="#FFFDF9" stroke="#141414" strokeWidth="0.9" />
          <rect x="218" y="55" width="38" height="6" rx="2" fill="#141414" />
          <rect x="218" y="66" width="62" height="6" rx="2" fill="#FFFDF9" stroke="#141414" strokeWidth="0.9" />
          <rect x="218" y="66" width="54" height="6" rx="2" fill="#FF4D1A" fillOpacity="0.65" />
          {/* 262K badge */}
          <rect x="218" y="78" width="62" height="14" rx="3" fill="#141414" />
          <text x="249" y="88" textAnchor="middle" fill="#FAF7F0" fontSize="7.5" fontWeight="800" fontFamily="ui-monospace, monospace">
            262K PTS
          </text>
        </svg>
        <figcaption className="edu-place-sketch-caption">
          <span>FIG 04C · AAVARTA WEBGL2 DRIFT</span>
          <span>GPU TELEMETRY</span>
        </figcaption>
      </figure>
    );
  }

  if (activeTrackId === 'y4-apps') {
    return (
      <figure
        key="sketch-apps"
        className="edu-place-sketch-frame is-sketch-swap"
        aria-label="GhostQueue and FinTeens multi-device web apps schematic"
      >
        <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
          <line x1="20" y1="106" x2="300" y2="106" stroke="#141414" strokeWidth="1.3" />

          {/* Desktop browser frame (FinTeens / Dashboard) */}
          <rect x="34" y="22" width="136" height="84" rx="6" fill="#FFFDF9" stroke="#141414" strokeWidth="1.5" />
          <line x1="34" y1="36" x2="170" y2="36" stroke="#141414" strokeWidth="1.1" />
          <circle cx="44" cy="29" r="2.5" fill="#FF4D1A" />
          <circle cx="53" cy="29" r="2.5" fill="#141414" opacity="0.35" />
          <circle cx="62" cy="29" r="2.5" fill="#141414" opacity="0.35" />
          {/* UI layout blocks inside desktop */}
          <rect x="44" y="44" width="54" height="24" rx="3" fill="#FF4D1A" fillOpacity="0.16" stroke="#141414" strokeWidth="1.1" />
          <rect x="104" y="44" width="56" height="24" rx="3" fill="#F3EFE6" stroke="#141414" strokeWidth="1.1" />
          <rect x="44" y="75" width="116" height="22" rx="3" fill="#F3EFE6" stroke="#141414" strokeWidth="1.1" />
          <line x1="52" y1="86" x2="132" y2="86" stroke="#141414" strokeWidth="1.6" strokeDasharray="18 6" />

          {/* Real-time Firestore sync arcs between desktop & phone */}
          <path d="M174 50 Q196 36 218 50" fill="none" stroke="#FF4D1A" strokeWidth="1.6" strokeDasharray="4 2" />
          <path d="M218 72 Q196 86 174 72" fill="none" stroke="#141414" strokeWidth="1.4" strokeDasharray="4 2" />
          <circle cx="196" cy="61" r="6" fill="#FF4D1A" stroke="#141414" strokeWidth="1.2" />

          {/* Mobile PWA phone (GhostQueue token card) */}
          <rect x="222" y="20" width="60" height="86" rx="9" fill="#FFFDF9" stroke="#141414" strokeWidth="1.55" />
          <line x1="244" y1="26" x2="260" y2="26" stroke="#141414" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="230" y="34" width="44" height="28" rx="4" fill="#FF4D1A" fillOpacity="0.88" stroke="#141414" strokeWidth="1.1" />
          <text x="252" y="52" textAnchor="middle" fill="#FAF7F0" fontSize="11" fontWeight="800" fontFamily="ui-monospace, monospace">
            #07
          </text>
          <rect x="230" y="68" width="44" height="10" rx="2" fill="#F3EFE6" stroke="#141414" strokeWidth="1" />
          <rect x="230" y="83" width="32" height="10" rx="2" fill="#F3EFE6" stroke="#141414" strokeWidth="1" />
        </svg>
        <figcaption className="edu-place-sketch-caption">
          <span>FIG 04D · GHOSTQUEUE &amp; FINTEENS</span>
          <span>REAL-TIME PWA</span>
        </figcaption>
      </figure>
    );
  }

  // Default Chapter 04 (`y4-capstone`): HealthGrid & EarthLens Multimodal AI Systems
  return (
    <figure
      key="sketch-capstone"
      className="edu-place-sketch-frame is-sketch-swap"
      aria-label="HealthGrid and EarthLens AI Systems Capstone schematic"
    >
      <svg viewBox="0 0 320 124" className="edu-place-sketch-svg" role="img" aria-hidden="true">
        {/* Left: EarthLens Multimodal Vision Lens */}
        <rect x="28" y="24" width="76" height="74" rx="6" fill="#FFFDF9" stroke="#141414" strokeWidth="1.5" />
        <circle cx="66" cy="56" r="21" fill="#F3EFE6" stroke="#141414" strokeWidth="1.35" />
        <circle cx="66" cy="56" r="11" fill="#FF4D1A" fillOpacity="0.2" stroke="#FF4D1A" strokeWidth="1.4" />
        <circle cx="66" cy="56" r="3.5" fill="#141414" />
        <text x="66" y="90" textAnchor="middle" fill="#141414" fontSize="7.5" fontWeight="800" fontFamily="ui-monospace, monospace">
          VISION AI
        </text>

        {/* Center: Structural Causal Model (HealthGrid) Graph */}
        <line x1="104" y1="60" x2="128" y2="40" stroke="#141414" strokeWidth="1.3" />
        <line x1="104" y1="60" x2="128" y2="80" stroke="#141414" strokeWidth="1.3" />
        <line x1="142" y1="40" x2="180" y2="60" stroke="#FF4D1A" strokeWidth="1.6" />
        <line x1="142" y1="80" x2="180" y2="60" stroke="#141414" strokeWidth="1.3" />
        <line x1="135" y1="47" x2="135" y2="73" stroke="#141414" strokeWidth="1.1" strokeDasharray="3 2" />
        <circle cx="135" cy="40" r="8" fill="#FFFDF9" stroke="#141414" strokeWidth="1.4" />
        <circle cx="135" cy="80" r="8" fill="#FFFDF9" stroke="#141414" strokeWidth="1.4" />
        <circle cx="186" cy="60" r="10" fill="#FF4D1A" stroke="#141414" strokeWidth="1.4" />

        {/* Right: Empirical Clinical & Hazard Output Plate */}
        <line x1="196" y1="60" x2="216" y2="60" stroke="#141414" strokeWidth="1.4" />
        <rect x="216" y="24" width="76" height="74" rx="6" fill="#FFFDF9" stroke="#141414" strokeWidth="1.5" />
        {/* ECG / Confidence waveform */}
        <path
          d="M224 54 H236 L242 38 L250 70 L256 48 L262 54 H284"
          fill="none"
          stroke="#FF4D1A"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="226" y="76" width="56" height="12" rx="2" fill="#141414" />
        <text x="254" y="85" textAnchor="middle" fill="#FAF7F0" fontSize="7" fontWeight="800" fontFamily="ui-monospace, monospace">
          HEALTHGRID
        </text>
      </svg>
      <figcaption className="edu-place-sketch-caption">
        <span>FIG 04A · HEALTHGRID &amp; EARTHLENS AI</span>
        <span>CAPSTONE · 2029</span>
      </figcaption>
    </figure>
  );
};
