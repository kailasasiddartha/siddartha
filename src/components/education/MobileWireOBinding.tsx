import React, { useId } from 'react';

/**
 * Photorealistic Twin-Wire (Wire-O) brushed-steel binding hardware rendered in a
 * wide unified SVG coordinate space with `xMidYMid slice` so wire loops and
 * punched paper slots remain 100% circular across phones (360px) and tablets (860px).
 */
export const MobileWireOBinding: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const steelId = `${uid}-steel`;
  const sheenId = `${uid}-sheen`;
  const topAoId = `${uid}-top-ao`;
  const boardId = `${uid}-board`;

  // 23 evenly spaced coil pairs (36px pitch) centered across a 864px viewBox so
  // `preserveAspectRatio="xMidYMid slice"` displays 9 pairs on 340px phones up to 23 on 860px tablets
  const coilCenters = Array.from({ length: 23 }, (_, i) => 36 + i * 36);

  return (
    <svg
      viewBox="0 0 864 50"
      className="edu-wireo-svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Brushed chrome-steel horizontal cylinder shading */}
        <linearGradient id={steelId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2E323A" />
          <stop offset="22%" stopColor="#A9B0BC" />
          <stop offset="44%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#7C838F" />
          <stop offset="100%" stopColor="#23262D" />
        </linearGradient>

        {/* Vertical curvature highlight along the arching wire bend */}
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="75%" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
        </linearGradient>

        {/* Ambient occlusion cast down from the top cover edge onto the paper */}
        <linearGradient id={topAoId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#14161B" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#14161B" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#14161B" stopOpacity="0" />
        </linearGradient>

        {/* Matte embossed charcoal hardcover top board */}
        <linearGradient id={boardId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2C2F38" />
          <stop offset="45%" stopColor="#1A1C22" />
          <stop offset="100%" stopColor="#101216" />
        </linearGradient>
      </defs>

      {/* Dark matte hardcover back-board lip visible behind the top of the sheets */}
      <rect x="0" y="0" width="864" height="20" fill={`url(#${boardId})`} />
      <line x1="0" y1="0.8" x2="864" y2="0.8" stroke="rgba(255,255,255,0.18)" strokeWidth="0.9" />

      {/* Top recessed stacked sheet edges peeking behind the active page */}
      <rect x="0" y="13" width="864" height="2" fill="#DDD7CA" />
      <rect x="0" y="15.5" width="864" height="2" fill="#ECE7DC" />

      {/* Active top paper sheet top margin */}
      <rect x="0" y="18" width="864" height="32" fill="#FCFBF7" />
      <line x1="0" y1="18.4" x2="864" y2="18.4" stroke="#FFFFFF" strokeWidth="1" />

      {/* Soft ambient shadow under the binding edge */}
      <rect x="0" y="18" width="864" height="20" fill={`url(#${topAoId})`} />

      {/* Subtle micro-perforated tear-off line below the punched binding margin */}
      <line
        x1="0"
        y1="44.5"
        x2="864"
        y2="44.5"
        stroke="rgba(20, 20, 20, 0.14)"
        strokeWidth="0.9"
        strokeDasharray="2.5 3.5"
      />

      {/* Die-Cut Paper Punch Slots + Angled Wire Cast Shadows + Twin-Wire Steel Loops */}
      {coilCenters.map((cx) => (
        <g key={cx}>
          <rect
            x={cx - 7.5}
            y="26.5"
            width="15"
            height="9.5"
            rx="4.2"
            fill="#14161B"
          />
          <path
            d={`M ${cx - 6.5} 36.2 L ${cx + 6.5} 36.2`}
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 6.5} 27.2 L ${cx + 6.5} 27.2`}
            stroke="rgba(0,0,0,0.65)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          <g opacity="0.14">
            <rect x={cx - 3.6} y="16" width="5.2" height="17.8" rx="2.6" fill="#0F172A" />
            <rect x={cx + 2.2} y="16" width="5.2" height="17.8" rx="2.6" fill="#0F172A" />
          </g>
          <g opacity="0.2">
            <rect x={cx - 2.6} y="16" width="3.4" height="16.8" rx="1.7" fill="#0F172A" />
            <rect x={cx + 3.2} y="16" width="3.4" height="16.8" rx="1.7" fill="#0F172A" />
          </g>

          <path
            d={`M ${cx - 4.4} 31.8 L ${cx - 4.4} 6.2 C ${cx - 4.4} 2.2, ${cx - 1.2} 2.2, ${cx - 1.2} 6.2 L ${cx - 1.2} 31.8`}
            fill="none"
            stroke={`url(#${steelId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 4.4} 31.8 L ${cx - 4.4} 6.2 C ${cx - 4.4} 2.2, ${cx - 1.2} 2.2, ${cx - 1.2} 6.2 L ${cx - 1.2} 31.8`}
            fill="none"
            stroke={`url(#${sheenId})`}
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          <path
            d={`M ${cx + 1.2} 31.8 L ${cx + 1.2} 6.2 C ${cx + 1.2} 2.2, ${cx + 4.4} 2.2, ${cx + 4.4} 6.2 L ${cx + 4.4} 31.8`}
            fill="none"
            stroke={`url(#${steelId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx + 1.2} 31.8 L ${cx + 1.2} 6.2 C ${cx + 1.2} 2.2, ${cx + 4.4} 2.2, ${cx + 4.4} 6.2 L ${cx + 4.4} 31.8`}
            fill="none"
            stroke={`url(#${sheenId})`}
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
export const MobilePageCurlCorner: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const uid = useId().replace(/:/g, '');
  const undersideId = `${uid}-curl-underside`;
  const exposedId = `${uid}-curl-exposed`;

  return (
    <button
      type="button"
      className="edu-mobile-dog-ear-btn"
      onClick={onClick}
      aria-label="Turn to next chapter"
    >
      <svg viewBox="0 0 46 46" className="edu-mobile-dog-ear-svg" aria-hidden="true">
        <defs>
          <linearGradient id={undersideId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#F1ECE1" />
            <stop offset="100%" stopColor="#D6CEBC" />
          </linearGradient>
          <linearGradient id={exposedId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DDD6C7" />
            <stop offset="100%" stopColor="#F2EEE5" />
          </linearGradient>
        </defs>
        <path d="M 46 0 L 46 46 L 0 46 Z" fill={`url(#${exposedId})`} />
        <path
          d="M 46 0 Q 20 18 0 46 L 46 46 Z"
          fill="rgba(17, 17, 17, 0.14)"
        />
        <path
          d="M 46 0 C 31 6, 22 14, 15 24 C 10 31, 6 39, 0 46 C 14 40, 26 32, 34 22 C 40 15, 44 8, 46 0 Z"
          fill={`url(#${undersideId})`}
          stroke="rgba(20, 20, 20, 0.12)"
          strokeWidth="0.8"
        />
      </svg>
    </button>
  );
};
