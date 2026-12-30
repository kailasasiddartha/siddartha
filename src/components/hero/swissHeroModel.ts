import type { HeroPolarity } from './heroEditionsModel';

export interface SwissHeroChapter {
  index: number;
  code: string;
  eyebrow: string;
  caption: string;
  line1: string;
  line2: string;
  wordLabel: string;
  polarity: HeroPolarity;
  note: string;
}

export interface ScatterVector {
  x: number;
  y: number;
  z: number;
  rotZ: number;
  rotY: number;
}

export interface KineticCharTransform {
  tx: number;
  ty: number;
  tz: number;
  rotZ: number;
  rotY: number;
  scale: number;
  opacity: number;
  blurPx: number;
}

export const SWISS_HERO_CHAPTERS: SwissHeroChapter[] = [
  {
    index: 0,
    code: '01',
    eyebrow: '01 — ENGINEER & BUILDER',
    caption: 'ENGINEER · SYSTEMS & AI',
    line1: 'SIDDARTHA',
    line2: 'KAILASA',
    wordLabel: 'Siddartha Kailasa',
    polarity: 'cream',
    note: 'I learn by pulling systems apart and rebuilding them until every layer holds up under pressure.',
  },
  {
    index: 1,
    code: '02',
    eyebrow: '02 — SELECTED WORK',
    caption: 'SELECTED WORK',
    line1: 'PORT',
    line2: 'FOLIO',
    wordLabel: 'Portfolio',
    polarity: 'orange',
    note: 'Things built, broken, and rebuilt from first principles.',
  },
  {
    index: 2,
    code: '03',
    eyebrow: '03 — EMPIRICAL CODE',
    caption: 'EMPIRICAL FIRST',
    line1: 'DEVEL',
    line2: 'OPER',
    wordLabel: 'Developer',
    polarity: 'cream',
    note: 'Skip the slide decks—wire up a working loop on Day 1 and stress-test every assumption.',
  },
  {
    index: 3,
    code: '04',
    eyebrow: '04 — CRAFT & MOTION',
    caption: 'INTENTIONAL CRAFT',
    line1: 'CREA',
    line2: 'TOR',
    wordLabel: 'Creator',
    polarity: 'orange',
    note: 'Polish isn’t decoration. How software feels is part of the engineering.',
  },
];

/**
 * Restrained, authoritative 3D assembly vectors so letters glide cleanly
 * into sharp Swiss alignment and undo smoothly without flying wildly.
 */
export const SCATTER_VECTORS: ScatterVector[] = [
  { x: -74, y: -46, z: 135, rotZ: -8, rotY: -14 },
  { x: 52, y: -58, z: -105, rotZ: 7, rotY: 12 },
  { x: -44, y: 54, z: 120, rotZ: -6, rotY: -11 },
  { x: 68, y: 42, z: 140, rotZ: 9, rotY: 15 },
  { x: -60, y: -34, z: -115, rotZ: -7, rotY: -12 },
  { x: 40, y: 60, z: 110, rotZ: 6, rotY: 10 },
  { x: -54, y: 46, z: 128, rotZ: -9, rotY: -13 },
  { x: 72, y: -40, z: -100, rotZ: 8, rotY: 12 },
  { x: -38, y: -52, z: 115, rotZ: -5, rotY: -9 },
];

/**
 * Maps normalized scroll progress [0..1] to continuous chapter space [0..3],
 * with generous lock-in plateaus around each chapter center (0, 1, 2, 3).
 */
export function mapScrollToChapterSpace(rawScroll: number): number {
  const clamped = Math.max(0, Math.min(1, rawScroll));
  const scaled = clamped * (SWISS_HERO_CHAPTERS.length - 1);
  const base = Math.floor(scaled);
  const frac = scaled - base;

  const shaped =
    frac < 0.24
      ? (frac / 0.24) * 0.06
      : frac > 0.76
      ? 0.94 + ((frac - 0.76) / 0.24) * 0.06
      : 0.06 + ((frac - 0.24) / 0.52) * 0.88;

  return Math.min(SWISS_HERO_CHAPTERS.length - 1, base + shaped);
}

/**
 * Returns the scroll progress [0..1] that centers a given chapter index [0..3].
 */
export function scrollProgressForSwissChapter(index: number): number {
  const clamped = Math.max(0, Math.min(SWISS_HERO_CHAPTERS.length - 1, index));
  return clamped / (SWISS_HERO_CHAPTERS.length - 1);
}

/**
 * Computes restrained, weighted per-character 3D assembly transform given `t` in [-1..1].
 */
export function computeKineticCharTransform(
  charIndex: number,
  totalChars: number,
  seedOffset: number,
  t: number
): KineticCharTransform {
  const absT = Math.min(1, Math.abs(t));
  const dir = t >= 0 ? 1 : -1;

  const normPos = totalChars > 1 ? charIndex / (totalChars - 1) : 0.5;
  const staggerShift = (normPos - 0.5) * 0.12;
  const staggeredAbs = Math.max(
    0,
    Math.min(1, absT + staggerShift * absT * 1.2)
  );

  const p = staggeredAbs * staggeredAbs * (1.2 - 0.2 * staggeredAbs);
  const v = SCATTER_VECTORS[(charIndex + seedOffset) % SCATTER_VECTORS.length];

  return {
    tx: v.x * p * dir || 0,
    ty: v.y * p * dir || 0,
    tz: v.z * p || 0,
    rotZ: v.rotZ * p * dir || 0,
    rotY: v.rotY * p * dir || 0,
    scale: 1 + p * 0.14,
    opacity: Math.max(0, Math.min(1, 1 - staggeredAbs * 1.15)),
    blurPx: p > 0.05 ? p * 2.6 : 0,
  };
}
