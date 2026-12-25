export type PinArtifactId =
  | 'manifesto'
  | 'build-loop'
  | 'obsessions'
  | 'studio-pass';

export interface PinLayoutPreset {
  id: PinArtifactId;
  /** Default horizontal anchor as % of board width (0..100) */
  xPct: number;
  /** Default vertical anchor in px from top of freeform board */
  yPx: number;
  rotateDeg: number;
  initialZ: number;
}

export interface BuildLoopStep {
  code: string;
  label: string;
  rule: string;
}

export const BUILD_LOOP_STEPS: BuildLoopStep[] = [
  {
    code: '01',
    label: 'Observe',
    rule: 'Start from the ugliest real friction—skip generic demos and listen to what actually breaks.',
  },
  {
    code: '02',
    label: 'Constrain',
    rule: 'Tight limits—24-hour clocks, edge hardware, low latency—force cleaner architectures than infinite time.',
  },
  {
    code: '03',
    label: 'Prototype',
    rule: 'Wire up a real working loop on Day 1 so reality—not slide decks—drives every engineering decision.',
  },
  {
    code: '04',
    label: 'Refine',
    rule: 'Polish the tactile craft and motion until the software feels physical, fast, and impossible to forget.',
  },
];

export const CURRENT_OBSESSIONS: string[] = [
  'Tactile analog & print mechanisms on the modern web',
  'Agentic AI workflows that verify their own output',
  'Real-time WebGL2 shaders, physics & GPU simulations',
  'Braun / Dieter Rams industrial precision & restraint',
];

export const STUDIO_PASS_FIELDS: Array<{ label: string; value: string; accent?: boolean }> = [
  { label: 'Fuel', value: 'Systems Curiosity' },
  { label: 'Cadence', value: '24h Sprints' },
  { label: 'Community', value: 'GDGoC GRIET', accent: true },
];

export const INITIAL_PIN_LAYOUT: Record<PinArtifactId, PinLayoutPreset> = {
  manifesto: {
    id: 'manifesto',
    xPct: 3,
    yPx: 30,
    rotateDeg: -2.2,
    initialZ: 2,
  },
  'build-loop': {
    id: 'build-loop',
    xPct: 36,
    yPx: 18,
    rotateDeg: 1.6,
    initialZ: 3,
  },
  obsessions: {
    id: 'obsessions',
    xPct: 71,
    yPx: 42,
    rotateDeg: -2.6,
    initialZ: 2,
  },
  'studio-pass': {
    id: 'studio-pass',
    xPct: 16,
    yPx: 344,
    rotateDeg: 1.1,
    initialZ: 4,
  },
};

export interface PinPosition {
  x: number;
  y: number;
}

/**
 * Computes pixel coordinates from responsive percentage presets and clamps
 * cleanly inside the board so no card overflows the studio frame at any width.
 */
export function resolveDefaultPinPosition(
  preset: PinLayoutPreset,
  cardWidth: number,
  cardHeight: number,
  boardWidth: number,
  boardHeight: number
): PinPosition {
  const rawX = (preset.xPct / 100) * boardWidth;
  return clampPinPosition(rawX, preset.yPx, cardWidth, cardHeight, boardWidth, boardHeight);
}

export function clampPinPosition(
  x: number,
  y: number,
  cardWidth: number,
  cardHeight: number,
  boardWidth: number,
  boardHeight: number,
  padding = 14
): PinPosition {
  const maxX = Math.max(padding, boardWidth - cardWidth - padding);
  const maxY = Math.max(padding, boardHeight - cardHeight - padding);
  return {
    x: Math.round(Math.max(padding, Math.min(maxX, x))),
    y: Math.round(Math.max(padding, Math.min(maxY, y))),
  };
}
