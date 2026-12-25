import { SectionId } from '../../types';

export type HeroEditionId =
  | 'ink-plate'
  | 'origami-fold'
  | 'shutter-snap'
  | 'gravity-typeset';

export type HeroPolarity = 'cream' | 'orange';
export type TileTone = 'primary' | 'secondary';

export interface HeroTileSpec {
  char: string;
  tone: TileTone;
  tilt: number;
  cutVariant?: number;
}

export interface HeroHorizonItem {
  label: string;
  projectId?: string;
  sectionId?: SectionId;
}

export interface HeroEditionConfig {
  id: HeroEditionId;
  index: number;
  code: string;
  name: string;
  wordLabel: string;
  polarity: HeroPolarity;
  cutoutPaper?: boolean;
  handwrittenNote: string;
  centerHint: string;
  leftRows: HeroTileSpec[][];
  rightRows: HeroTileSpec[][];
  horizonItems: HeroHorizonItem[];
}

export const HERO_EDITIONS: HeroEditionConfig[] = [
  {
    id: 'ink-plate',
    index: 0,
    code: '01',
    name: 'Ink & Plate',
    wordLabel: 'Siddartha Kailasa',
    polarity: 'cream',
    cutoutPaper: true,
    handwrittenNote: '',
    centerHint: 'Scroll or tap to open Portfolio',
    // Row 1: SiDD  [Sketch]  ARTHA
    // Row 2: KAiL  [Sketch]  ASA
    leftRows: [
      [
        { char: 'S', tone: 'primary', tilt: -1.8, cutVariant: 0 },
        { char: 'i', tone: 'primary', tilt: 1.2, cutVariant: 1 },
        { char: 'D', tone: 'primary', tilt: -0.9, cutVariant: 2 },
        { char: 'D', tone: 'primary', tilt: 1.5, cutVariant: 3 },
      ],
      [
        { char: 'K', tone: 'primary', tilt: 1.1, cutVariant: 4 },
        { char: 'A', tone: 'primary', tilt: -1.5, cutVariant: 5 },
        { char: 'i', tone: 'primary', tilt: 0.9, cutVariant: 6 },
        { char: 'L', tone: 'primary', tilt: -1.2, cutVariant: 7 },
      ],
    ],
    rightRows: [
      [
        { char: 'A', tone: 'primary', tilt: -1.4, cutVariant: 3 },
        { char: 'R', tone: 'primary', tilt: 1.3, cutVariant: 1 },
        { char: 'T', tone: 'primary', tilt: -0.8, cutVariant: 5 },
        { char: 'H', tone: 'primary', tilt: 1.4, cutVariant: 0 },
        { char: 'A', tone: 'primary', tilt: -1.2, cutVariant: 4 },
      ],
      [
        { char: 'A', tone: 'primary', tilt: 1.2, cutVariant: 2 },
        { char: 'S', tone: 'primary', tilt: -1.4, cutVariant: 7 },
        { char: 'A', tone: 'primary', tilt: 1.0, cutVariant: 6 },
      ],
    ],
    horizonItems: [
      { label: 'AI / ML', projectId: 'earth-lens' },
      { label: 'WebGL2 & 3D', projectId: 'aavarta' },
      { label: 'Linux Kernel SOC', projectId: 'kavacha' },
      { label: 'Full-Stack Web', projectId: 'ghost-queue' },
    ],
  },
  {
    id: 'origami-fold',
    index: 1,
    code: '02',
    name: 'Origami Fold',
    wordLabel: 'Portfolio',
    polarity: 'orange',
    handwrittenNote: 'selected engineering builds & experiments',
    centerHint: 'Scroll or tap to open Developer',
    // Row 1: PO [icon] RT  |  Row 2: FO [ ] LIO
    leftRows: [
      [
        { char: 'P', tone: 'primary', tilt: -2.4 },
        { char: 'O', tone: 'primary', tilt: 2.0 },
      ],
      [
        { char: 'F', tone: 'secondary', tilt: 1.8 },
        { char: 'O', tone: 'primary', tilt: -2.1 },
      ],
    ],
    rightRows: [
      [
        { char: 'R', tone: 'secondary', tilt: -1.8 },
        { char: 'T', tone: 'primary', tilt: 2.3 },
      ],
      [
        { char: 'L', tone: 'primary', tilt: -1.5 },
        { char: 'I', tone: 'secondary', tilt: 2.2 },
        { char: 'O', tone: 'primary', tilt: -1.9 },
      ],
    ],
    horizonItems: [
      { label: 'EarthLens · Gemini', projectId: 'earth-lens' },
      { label: 'HealthGrid · 2nd Place', projectId: 'healthgrid' },
      { label: 'Aavarata · 262K GPU', projectId: 'aavarta' },
      { label: 'Kavacha · Edge SOC', projectId: 'kavacha' },
    ],
  },
  {
    id: 'shutter-snap',
    index: 2,
    code: '03',
    name: '35mm Shutter',
    wordLabel: 'Developer',
    polarity: 'cream',
    handwrittenNote: 'systems curiosity · empirical code',
    centerHint: 'Scroll or tap to open Creator',
    // Row 1: DEV [icon] EL  |  Row 2: OP [ ] ER
    leftRows: [
      [
        { char: 'D', tone: 'primary', tilt: -2.1 },
        { char: 'E', tone: 'primary', tilt: 1.8 },
        { char: 'V', tone: 'secondary', tilt: -1.6 },
      ],
      [
        { char: 'O', tone: 'secondary', tilt: 1.9 },
        { char: 'P', tone: 'primary', tilt: -2.2 },
      ],
    ],
    rightRows: [
      [
        { char: 'E', tone: 'primary', tilt: 2.1 },
        { char: 'L', tone: 'primary', tilt: -1.7 },
      ],
      [
        { char: 'E', tone: 'primary', tilt: -1.4 },
        { char: 'R', tone: 'secondary', tilt: 2.4 },
      ],
    ],
    horizonItems: [
      { label: "Bit N Build '26 State Winner", sectionId: 'certifications' },
      { label: 'Convergence 2K26 · 2nd', projectId: 'healthgrid' },
      { label: 'TechSprint · Top 10', projectId: 'earth-lens' },
      { label: 'GDGoC GRIET Lead', sectionId: 'about' },
    ],
  },
  {
    id: 'gravity-typeset',
    index: 3,
    code: '04',
    name: 'Gravity Typeset',
    wordLabel: 'Creator',
    polarity: 'orange',
    handwrittenNote: 'nudge the tiles · physics active',
    centerHint: 'Continue to About',
    // Row 1: CR [aperture] EA  |  Row 2: TO [ ] R
    leftRows: [
      [
        { char: 'C', tone: 'primary', tilt: -2.5 },
        { char: 'R', tone: 'primary', tilt: 2.1 },
      ],
      [
        { char: 'T', tone: 'secondary', tilt: 1.7 },
        { char: 'O', tone: 'primary', tilt: -2.2 },
      ],
    ],
    rightRows: [
      [
        { char: 'E', tone: 'secondary', tilt: -1.9 },
        { char: 'A', tone: 'primary', tilt: 2.4 },
      ],
      [
        { char: 'R', tone: 'primary', tilt: -1.6 },
      ],
    ],
    horizonItems: [
      { label: 'TypeScript & React', sectionId: 'projects' },
      { label: 'Three.js & Shaders', projectId: 'aavarta' },
      { label: 'B.Tech AI & ML', sectionId: 'education' },
      { label: 'Let’s Build Together', sectionId: 'connect' },
    ],
  },
];

export function wrapEditionIndex(index: number): number {
  const count = HERO_EDITIONS.length;
  return ((Math.round(index) % count) + count) % count;
}

export function getHeroEdition(index: number): HeroEditionConfig {
  return HERO_EDITIONS[wrapEditionIndex(index)] ?? HERO_EDITIONS[0];
}

export function nextHeroEditionIndex(currentIndex: number, delta: 1 | -1 = 1): number {
  return wrapEditionIndex(currentIndex + delta);
}

/**
 * Maps normalized scroll progress (0..1) inside the sticky hero scroll track
 * to one of the 4 interactive hero editions (0..3).
 */
export function resolveEditionFromScrollProgress(progress: number): number {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const count = HERO_EDITIONS.length;
  if (clamped >= 1) return count - 1;
  return Math.min(count - 1, Math.floor(clamped * count));
}

/**
 * Returns a comfortable normalized scroll stop inside the target edition's band
 * so programmatic clicks/jumps land cleanly without sitting on a boundary.
 */
export function scrollProgressForEdition(index: number): number {
  const wrapped = wrapEditionIndex(index);
  const stops = [0, 0.34, 0.62, 0.92];
  return stops[wrapped] ?? 0;
}
