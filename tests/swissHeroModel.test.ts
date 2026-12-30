import { describe, expect, it } from 'bun:test';
import {
  SWISS_HERO_CHAPTERS,
  computeKineticCharTransform,
  mapScrollToChapterSpace,
  scrollProgressForSwissChapter,
} from '../src/components/hero/swissHeroModel';

describe('swissHeroModel', () => {
  it('defines 4 alternating white/orange Swiss chapters in exact order', () => {
    expect(SWISS_HERO_CHAPTERS.map((c) => c.wordLabel)).toEqual([
      'Siddartha Kailasa',
      'Portfolio',
      'Developer',
      'Creator',
    ]);
    expect(SWISS_HERO_CHAPTERS.map((c) => c.polarity)).toEqual([
      'cream',
      'orange',
      'cream',
      'orange',
    ]);
  });

  it('maps scroll progress smoothly across [0..3] and round-trips chapter stops', () => {
    expect(mapScrollToChapterSpace(-0.5)).toBe(0);
    expect(mapScrollToChapterSpace(0)).toBe(0);
    expect(mapScrollToChapterSpace(1)).toBe(3);
    expect(mapScrollToChapterSpace(2)).toBe(3);

    for (let i = 0; i < SWISS_HERO_CHAPTERS.length; i++) {
      const stop = scrollProgressForSwissChapter(i);
      expect(mapScrollToChapterSpace(stop)).toBeCloseTo(i, 3);
    }
  });

  it('locks characters cleanly at t=0 and scatters symmetrically on forward and reverse undo', () => {
    const rest = computeKineticCharTransform(2, 9, 0, 0);
    expect(rest.tx).toBe(0);
    expect(rest.ty).toBe(0);
    expect(rest.tz).toBe(0);
    expect(rest.opacity).toBe(1);
    expect(rest.blurPx).toBe(0);

    const forward = computeKineticCharTransform(2, 9, 0, 0.8);
    const reverse = computeKineticCharTransform(2, 9, 0, -0.8);
    expect(Math.abs(forward.tx)).toBeGreaterThan(10);
    expect(Math.abs(forward.tx)).toBeLessThan(90);
    expect(forward.tx).toBeCloseTo(-reverse.tx, 4);
    expect(forward.ty).toBeCloseTo(-reverse.ty, 4);
    expect(forward.tz).toBeCloseTo(reverse.tz, 4);
    expect(forward.opacity).toBeLessThan(0.5);
  });
});
