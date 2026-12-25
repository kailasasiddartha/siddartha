import { describe, expect, it } from 'bun:test';
import {
  HERO_EDITIONS,
  getHeroEdition,
  nextHeroEditionIndex,
  resolveEditionFromScrollProgress,
  scrollProgressForEdition,
  wrapEditionIndex,
} from '../src/components/hero/heroEditionsModel';
import { PROJECTS_DATA } from '../src/config/portfolioData';

describe('heroEditionsModel', () => {
  it('defines all 4 distinct interactive hero styles with alternating cream/orange polarity and custom words', () => {
    expect(HERO_EDITIONS.map((e) => e.id)).toEqual([
      'ink-plate',
      'origami-fold',
      'shutter-snap',
      'gravity-typeset',
    ]);
    expect(HERO_EDITIONS.map((e) => e.wordLabel)).toEqual([
      'Siddartha Kailasa',
      'Portfolio',
      'Developer',
      'Creator',
    ]);
    expect(HERO_EDITIONS.map((e) => e.polarity)).toEqual([
      'cream',
      'orange',
      'cream',
      'orange',
    ]);
    // Page 01 spells SiDDARTHA on Row 1 and KAiLASA on Row 2 across the center sketch
    const p1 = HERO_EDITIONS[0];
    expect(
      [...p1.leftRows[0], ...p1.rightRows[0]].map((t) => t.char).join('')
    ).toBe('SiDDARTHA');
    expect(
      [...p1.leftRows[1], ...p1.rightRows[1]].map((t) => t.char).join('')
    ).toBe('KAiLASA');

    // Pages 02-04 read across Row 1 (left+right) then Row 2 (left+right)
    const otherWords = HERO_EDITIONS.slice(1).map((e) =>
      [...e.leftRows[0], ...e.rightRows[0], ...e.leftRows[1], ...e.rightRows[1]]
        .map((t) => t.char)
        .join('')
    );
    expect(otherWords).toEqual(['PORTFOLIO', 'DEVELOPER', 'CREATOR']);
  });

  it('wraps and steps cleanly across all 4 editions', () => {
    expect(wrapEditionIndex(-1)).toBe(3);
    expect(wrapEditionIndex(4)).toBe(0);
    expect(nextHeroEditionIndex(3, 1)).toBe(0);
    expect(nextHeroEditionIndex(0, -1)).toBe(3);
    expect(getHeroEdition(5).id).toBe('origami-fold');
  });

  it('maps scroll progress cleanly into the 4 pages and round-trips edition stops', () => {
    expect(resolveEditionFromScrollProgress(-0.2)).toBe(0);
    expect(resolveEditionFromScrollProgress(0)).toBe(0);
    expect(resolveEditionFromScrollProgress(0.24)).toBe(0);
    expect(resolveEditionFromScrollProgress(0.26)).toBe(1);
    expect(resolveEditionFromScrollProgress(0.51)).toBe(2);
    expect(resolveEditionFromScrollProgress(0.76)).toBe(3);
    expect(resolveEditionFromScrollProgress(1.5)).toBe(3);

    for (let i = 0; i < HERO_EDITIONS.length; i++) {
      expect(resolveEditionFromScrollProgress(scrollProgressForEdition(i))).toBe(i);
    }
  });

  it('links every projectId in horizon items to a valid PROJECTS_DATA entry', () => {
    const projectIds = new Set(PROJECTS_DATA.map((p) => p.id));
    for (const edition of HERO_EDITIONS) {
      expect(edition.horizonItems.length).toBeGreaterThanOrEqual(4);
      for (const item of edition.horizonItems) {
        if (item.projectId) {
          expect(projectIds.has(item.projectId)).toBe(true);
        }
      }
    }
  });
});
