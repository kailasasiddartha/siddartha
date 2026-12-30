import { describe, expect, it } from 'bun:test';
import {
  LANYARD_BOUNDS,
  LANYARD_REST_STATE,
  applyElasticDragOffset,
  computeClaspCollarPoint,
  computeLanyardCurve,
  generateBadgeQrMatrix,
  isLanyardSettled,
  stepLanyardPhysics,
} from '../src/components/about/hangingIdCardModel';

describe('hangingIdCardModel', () => {
  it('applies soft elastic clamping within lanyard pull bounds', () => {
    const gentle = applyElasticDragOffset(30, 20);
    expect(gentle.x).toBe(30);
    expect(gentle.y).toBe(20);

    const extreme = applyElasticDragOffset(800, 600);
    expect(extreme.x).toBeLessThan(LANYARD_BOUNDS.maxX);
    expect(extreme.y).toBeLessThan(LANYARD_BOUNDS.maxY);

    const lifted = applyElasticDragOffset(-800, -500);
    expect(lifted.x).toBeGreaterThan(-LANYARD_BOUNDS.maxX);
    expect(lifted.y).toBeGreaterThan(LANYARD_BOUNDS.minY);
  });

  it('oscillates and settles smoothly back to rest after release', () => {
    let state = {
      ...LANYARD_REST_STATE,
      x: 75,
      y: 25,
      vx: 60,
      angle: -10,
    };
    const restTarget = { x: 0, y: 0, tiltX: 0, tiltY: 0 };

    expect(isLanyardSettled(state, restTarget)).toBe(false);

    for (let i = 0; i < 210; i++) {
      state = stepLanyardPhysics(state, 1 / 60, false, restTarget);
    }

    expect(isLanyardSettled(state, restTarget)).toBe(true);
    expect(Math.abs(state.x)).toBeLessThan(0.5);
    expect(Math.abs(state.angle)).toBeLessThan(0.5);
  });

  it('locks the lanyard endpoint into the rotated metal clasp collar', () => {
    const restCollar = computeClaspCollarPoint(170, 184, 0, 0, 0);
    expect(restCollar.x).toBeCloseTo(170, 4);
    expect(restCollar.y).toBeCloseTo(160, 4);

    const swungCollar = computeClaspCollarPoint(170, 184, 40, 10, 30);
    expect(swungCollar.x).toBeCloseTo(222, 1);
    expect(swungCollar.y).toBeCloseTo(173.2, 1);

    const curve = computeLanyardCurve(170, 184, 40, 10, 30);
    expect(curve.endX).toBeCloseTo(swungCollar.x, 4);
    expect(curve.endY).toBeCloseTo(swungCollar.y, 4);
    expect(curve.path).toContain('M 170.0 -6.0 Q');
  });

  it('generates a deterministic 21x21 QR matrix with corner finder patterns', () => {
    const qrA = generateBadgeQrMatrix('https://github.com/kailasasiddartha');
    const qrB = generateBadgeQrMatrix('https://github.com/kailasasiddartha');

    expect(qrA.length).toBe(21);
    expect(qrA[0].length).toBe(21);
    expect(qrA).toEqual(qrB);
    expect(qrA[0][0]).toBe(true);
    expect(qrA[3][3]).toBe(true);
    expect(qrA[1][1]).toBe(false);
  });
});
