import { describe, expect, it } from 'bun:test';
import {
  BUILD_LOOP_STEPS,
  CURRENT_OBSESSIONS,
  INITIAL_PIN_LAYOUT,
  clampPinPosition,
  resolveDefaultPinPosition,
} from '../src/components/about/aboutPinboardModel';

describe('aboutPinboardModel', () => {
  it('defines all 4 distinct studio pinboard artifacts and 4 build loop steps', () => {
    expect(Object.keys(INITIAL_PIN_LAYOUT)).toEqual([
      'manifesto',
      'build-loop',
      'obsessions',
      'studio-pass',
    ]);
    expect(BUILD_LOOP_STEPS.length).toBe(4);
    expect(CURRENT_OBSESSIONS.length).toBeGreaterThanOrEqual(4);
  });

  it('clamps dragged card positions cleanly inside studio board bounds', () => {
    const tooLeft = clampPinPosition(-200, -40, 320, 220, 1100, 620);
    expect(tooLeft).toEqual({ x: 14, y: 14 });

    const tooFarRight = clampPinPosition(1500, 900, 320, 220, 1100, 620);
    expect(tooFarRight).toEqual({ x: 766, y: 386 });
  });

  it('resolves responsive default positions inside bounds across 960px and 1360px boards', () => {
    for (const boardW of [960, 1180, 1360]) {
      for (const preset of Object.values(INITIAL_PIN_LAYOUT)) {
        const pos = resolveDefaultPinPosition(preset, 320, 220, boardW, 620);
        expect(pos.x).toBeGreaterThanOrEqual(14);
        expect(pos.x + 320).toBeLessThanOrEqual(boardW - 14);
        expect(pos.y).toBeGreaterThanOrEqual(14);
        expect(pos.y + 220).toBeLessThanOrEqual(620 - 14);
      }
    }
  });
});
