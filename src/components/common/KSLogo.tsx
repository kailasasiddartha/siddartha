import React from 'react';

interface KSLogoProps {
  className?: string;
  theme?: 'light' | 'dark';
  color?: string;
  style?: React.CSSProperties;
  height?: number | string;
  width?: number | string;
  ariaLabel?: string;
  decorative?: boolean;
}

/**
 * Reusable Code-Based Vector KS Monogram Logo
 * Accurately reproduces the original brand letterforms using pure SVG paths.
 * Automatically adapts between Light (#121316) and Dark (#FFFFFF) themes.
 */
export const KSLogo: React.FC<KSLogoProps> = ({
  className,
  theme,
  color,
  style,
  height,
  width,
  ariaLabel = 'KS Monogram Logo',
  decorative = false,
}) => {
  // Determine fill color: explicit color > dark (#FFFFFF) > light (#121316) > currentColor
  const fillColor = color
    ? color
    : theme === 'dark'
    ? '#FFFFFF'
    : theme === 'light'
    ? '#121316'
    : 'currentColor';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 721 492"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
      style={{
        display: 'block',
        color: fillColor,
        fill: fillColor,
        ...(height !== undefined ? { height } : {}),
        ...(width !== undefined ? { width } : {}),
        maxWidth: '100%',
        ...style,
      }}
    >
      {/* 
        Code-Based Vector KS Monogram
        - Path 1: Vertical stem of K with diagonal architectural slit near base
        - Path 2: Bottom triangular wedge beneath the diagonal slit
        - Path 3: Upper & lower diagonal chevron arms of K
        - Path 4: Smooth geometric S letterform with cubic Bézier curves
      */}
      <path d="M 0 0 L 122 0 L 122 339 L 0 472 Z" />
      <path d="M 122 364 L 122 491 L 7 491 Z" />
      <path d="M 315 0 L 430 0 L 237 224 L 451 491 L 301 491 L 160 307 L 157 305 L 137 323 L 137 224 L 140 215 Z" />
      <path d="M 517 0 L 702 0 L 649 99 C 649.0 99.0, 530.7 98.8, 504 100 C 477.3 101.2, 493.7 103.2, 489 106 C 484.3 108.8, 479.5 112.8, 476 117 C 472.5 121.2, 469.7 127.2, 468 131 C 466.3 134.8, 466.3 137.0, 466 140 C 465.7 143.0, 465.3 145.5, 466 149 C 466.7 152.5, 467.0 156.7, 470 161 C 473.0 165.3, 480.2 172.0, 484 175 C 487.8 178.0, 474.3 174.2, 493 179 C 511.7 183.8, 572.5 197.7, 596 204 C 619.5 210.3, 624.7 213.3, 634 217 C 643.3 220.7, 645.5 222.2, 652 226 C 658.5 229.8, 665.7 233.7, 673 240 C 680.3 246.3, 690.5 257.3, 696 264 C 701.5 270.7, 702.7 273.0, 706 280 C 709.3 287.0, 713.7 298.2, 716 306 C 718.3 313.8, 719.3 318.0, 720 327 C 720.7 336.0, 720.5 351.3, 720 360 C 719.5 368.7, 718.8 371.7, 717 379 C 715.2 386.3, 712.2 396.3, 709 404 C 705.8 411.7, 702.3 418.2, 698 425 C 693.7 431.8, 687.3 439.8, 683 445 C 678.7 450.2, 677.8 451.3, 672 456 C 666.2 460.7, 655.0 468.8, 648 473 C 641.0 477.2, 635.8 478.8, 630 481 C 624.2 483.2, 620.3 484.5, 613 486 C 605.7 487.5, 609.5 489.3, 586 490 C 562.5 490.7, 472.0 490.0, 472 490 L 393 390 C 393.0 390.0, 531.8 390.3, 563 389 C 594.2 387.7, 575.5 384.8, 580 382 C 584.5 379.2, 587.3 375.5, 590 372 C 592.7 368.5, 594.7 364.3, 596 361 C 597.3 357.7, 597.8 356.0, 598 352 C 598.2 348.0, 598.2 341.5, 597 337 C 595.8 332.5, 593.5 328.5, 591 325 C 588.5 321.5, 587.2 319.2, 582 316 C 576.8 312.8, 581.7 312.7, 560 306 C 538.3 299.3, 475.0 283.3, 452 276 C 429.0 268.7, 430.8 267.0, 422 262 C 413.2 257.0, 405.7 251.5, 399 246 C 392.3 240.5, 386.7 234.5, 382 229 C 377.3 223.5, 374.8 220.7, 371 213 C 367.2 205.3, 361.5 193.5, 359 183 C 356.5 172.5, 355.8 159.8, 356 150 C 356.2 140.2, 358.2 131.8, 360 124 C 361.8 116.2, 364.5 109.2, 367 103 C 369.5 96.8, 371.0 93.5, 375 87 C 379.0 80.5, 384.7 71.5, 391 64 C 397.3 56.5, 404.8 48.8, 413 42 C 421.2 35.2, 429.8 28.7, 440 23 C 450.2 17.3, 464.2 11.5, 474 8 C 483.8 4.5, 492.0 3.2, 499 2 C 506.0 0.8, 516.0 1.0, 516 1 Z" />
    </svg>
  );
};

export default KSLogo;
