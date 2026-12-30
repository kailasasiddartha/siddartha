import React from 'react';

/**
 * Photorealistic 9-pair Twin-Wire (Wire-O) brushed-steel binding hardware
 * rendered in a single unified SVG coordinate space so every wire arch,
 * specular highlight, cast paper shadow, and die-cut paper hole aligns
 * with subpixel accuracy at any mobile viewport width.
 */
export const MobileWireOBinding: React.FC = () => {
  const coilCenters = [26, 62, 98, 134, 170, 206, 242, 278, 314];

  return (
    <svg
      viewBox="0 0 340 50"
      className="edu-wireo-svg"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Brushed chrome-steel horizontal cylinder shading */}
        <linearGradient id="wireo-steel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2E323A" />
          <stop offset="22%" stopColor="#A9B0BC" />
          <stop offset="44%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#7C838F" />
          <stop offset="100%" stopColor="#23262D" />
        </linearGradient>

        {/* Vertical curvature highlight along the arching wire bend */}
        <linearGradient id="wireo-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="75%" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
        </linearGradient>

        {/* Ambient occlusion cast down from the top cover edge onto the paper */}
        <linearGradient id="wireo-top-ao" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#14161B" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#14161B" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#14161B" stopOpacity="0" />
        </linearGradient>

        {/* Matte embossed charcoal hardcover top board */}
        <linearGradient id="wireo-board" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2C2F38" />
          <stop offset="45%" stopColor="#1A1C22" />
          <stop offset="100%" stopColor="#101216" />
        </linearGradient>

        {/* Soft directional shadow cast by each steel wire onto the cotton paper */}
        <filter id="wireo-shadow" x="-30%" y="-20%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.35" />
        </filter>
      </defs>

      {/* Dark matte hardcover back-board lip visible behind the top of the sheets */}
      <path
        d="M 0 10 Q 0 2 8 2 L 332 2 Q 340 2 340 10 L 340 20 L 0 20 Z"
        fill="url(#wireo-board)"
      />
      <line x1="6" y1="3" x2="334" y2="3" stroke="rgba(255,255,255,0.18)" strokeWidth="0.9" />

      {/* Top recessed stacked sheet edges peeking behind the active page */}
      <rect x="4" y="13" width="332" height="2" rx="1" fill="#DDD7CA" />
      <rect x="2" y="15.5" width="336" height="2" rx="1" fill="#ECE7DC" />

      {/* Active top paper sheet top margin */}
      <path
        d="M 0 18 L 340 18 L 340 50 L 0 50 Z"
        fill="#FCFBF7"
      />
      <line x1="0" y1="18.4" x2="340" y2="18.4" stroke="#FFFFFF" strokeWidth="1" />

      {/* Soft ambient shadow under the binding edge */}
      <rect x="0" y="18" width="340" height="20" fill="url(#wireo-top-ao)" />

      {/* Subtle micro-perforated tear-off line below the punched binding margin */}
      <line
        x1="10"
        y1="44.5"
        x2="330"
        y2="44.5"
        stroke="rgba(20, 20, 20, 0.14)"
        strokeWidth="0.9"
        strokeDasharray="2.5 3.5"
      />

      {/* 9 Die-Cut Paper Punch Slots + Angled Wire Cast Shadows + Twin-Wire Steel Loops */}
      {coilCenters.map((cx) => (
        <g key={cx}>
          {/* Recessed die-cut oval-square paper hole (shows dark hardcover board underneath!) */}
          <rect
            x={cx - 7.5}
            y="26.5"
            width="15"
            height="9.5"
            rx="4.2"
            fill="#14161B"
          />
          {/* Inner paper thickness rim highlight at bottom of punch slot */}
          <path
            d={`M ${cx - 6.5} 36.2 L ${cx + 6.5} 36.2`}
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          {/* Inner dark top lip shadow inside the paper cut */}
          <path
            d={`M ${cx - 6.5} 27.2 L ${cx + 6.5} 27.2`}
            stroke="rgba(0,0,0,0.65)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Soft directional shadow cast by the pair of steel wires onto the paper */}
          <g filter="url(#wireo-shadow)" opacity="0.28">
            <rect x={cx - 2.6} y="16" width="3.4" height="17" rx="1.7" fill="#0F172A" />
            <rect x={cx + 3.2} y="16" width="3.4" height="17" rx="1.7" fill="#0F172A" />
          </g>

          {/* Left steel wire arch curving over top of cover straight into punch hole */}
          <path
            d={`M ${cx - 4.4} 31.8 L ${cx - 4.4} 6.2 C ${cx - 4.4} 2.2, ${cx - 1.2} 2.2, ${cx - 1.2} 6.2 L ${cx - 1.2} 31.8`}
            fill="none"
            stroke="url(#wireo-steel)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 4.4} 31.8 L ${cx - 4.4} 6.2 C ${cx - 4.4} 2.2, ${cx - 1.2} 2.2, ${cx - 1.2} 6.2 L ${cx - 1.2} 31.8`}
            fill="none"
            stroke="url(#wireo-sheen)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Right steel wire arch of the twin-wire pair */}
          <path
            d={`M ${cx + 1.2} 31.8 L ${cx + 1.2} 6.2 C ${cx + 1.2} 2.2, ${cx + 4.4} 2.2, ${cx + 4.4} 6.2 L ${cx + 4.4} 31.8`}
            fill="none"
            stroke="url(#wireo-steel)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx + 1.2} 31.8 L ${cx + 1.2} 6.2 C ${cx + 1.2} 2.2, ${cx + 4.4} 2.2, ${cx + 4.4} 6.2 L ${cx + 4.4} 31.8`}
            fill="none"
            stroke="url(#wireo-sheen)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
};

/**
 * Photorealistic curved 3D paper dog-ear curl corner at the bottom-right
 * of the active notebook sheet, showing the exposed sheet underneath and
 * soft curved shadow beneath the turned corner.
 */
export const MobilePageCurlCorner: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    className="edu-mobile-dog-ear-btn"
    onClick={onClick}
    aria-label="Turn to next chapter"
  >
    <svg viewBox="0 0 46 46" className="edu-mobile-dog-ear-svg" aria-hidden="true">
      <defs>
        <linearGradient id="curl-underside" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#F1ECE1" />
          <stop offset="100%" stopColor="#D6CEBC" />
        </linearGradient>
        <linearGradient id="curl-exposed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DDD6C7" />
          <stop offset="100%" stopColor="#F2EEE5" />
        </linearGradient>
      </defs>
      {/* Underlying next sheet triangle revealed by the curl */}
      <path d="M 46 0 L 46 46 L 0 46 Z" fill="url(#curl-exposed)" />
      {/* Soft shadow cast under the lifted curl fold */}
      <path
        d="M 46 0 Q 20 18 0 46 L 46 46 Z"
        fill="rgba(17, 17, 17, 0.14)"
      />
      {/* Curved folded back-face of the lifted corner */}
      <path
        d="M 46 0 C 31 6, 22 14, 15 24 C 10 31, 6 39, 0 46 C 14 40, 26 32, 34 22 C 40 15, 44 8, 46 0 Z"
        fill="url(#curl-underside)"
        stroke="rgba(20, 20, 20, 0.12)"
        strokeWidth="0.8"
      />
    </svg>
  </button>
);
