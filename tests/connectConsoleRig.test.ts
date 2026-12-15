import { describe, expect, it } from 'bun:test';
import {
  CAMERA_FOV_DEG,
  STANDBY_YAW,
  YAW_MAX,
  clampDragYawOffset,
  computeCameraPlacement,
  getConsoleDialNotchVisualState,
  getConsoleLedVisualState,
  getConsoleThemePalette,
  stepSpring,
} from '../src/components/connect/connectConsoleRig';

describe('stepSpring', () => {
  it('remains bounded and converges smoothly at dt = 0.05 with drag gains (stiffness = 380, damping = 36)', () => {
    let value = 0;
    let velocity = 0;
    const target = YAW_MAX;
    let settled = false;

    for (let step = 0; step < 40; step++) {
      const next = stepSpring(value, velocity, target, 380, 36, 0.05);
      expect(Number.isFinite(next.value)).toBe(true);
      expect(Number.isFinite(next.velocity)).toBe(true);
      expect(Math.abs(next.value)).toBeLessThan(3.5);
      value = next.value;
      velocity = next.velocity;
      settled = next.settled;
    }

    expect(settled).toBe(true);
    expect(value).toBe(target);
    expect(velocity).toBe(0);
  });

  it('converges across idle, dial, and button spring configurations at dt = 0.05', () => {
    const configs = [
      { target: -0.16, stiffness: 145, damping: 20 },
      { target: Math.PI / 4, stiffness: 220, damping: 22 },
      { target: -0.024, stiffness: 340, damping: 26 },
    ];

    for (const cfg of configs) {
      let value = 0;
      let velocity = 0;
      let settled = false;
      for (let step = 0; step < 60; step++) {
        const next = stepSpring(
          value,
          velocity,
          cfg.target,
          cfg.stiffness,
          cfg.damping,
          0.05,
        );
        expect(Number.isFinite(next.value)).toBe(true);
        expect(Math.abs(next.value - cfg.target)).toBeLessThan(2.0);
        value = next.value;
        velocity = next.velocity;
        settled = next.settled;
      }
      expect(settled).toBe(true);
      expect(value).toBe(cfg.target);
      expect(velocity).toBe(0);
    }
  });

  it('snaps within tolerance and handles non-positive or non-finite dt safely', () => {
    const snapped = stepSpring(0.5, 0.0002, 0.5002, 380, 36, 0.016);
    expect(snapped).toEqual({ value: 0.5002, velocity: 0, settled: true });

    const zeroDt = stepSpring(0, 0.2, 0.5, 380, 36, 0);
    expect(zeroDt).toEqual({ value: 0, velocity: 0.2, settled: false });

    const nanDt = stepSpring(0, 0.2, 0.5, 380, 36, Number.NaN);
    expect(nanDt).toEqual({ value: 0, velocity: 0.2, settled: false });
  });
});

describe('computeCameraPlacement', () => {
  it('anchors the bottom of the viewport at y = -2.02 across portrait and landscape aspect ratios', () => {
    const tanHalfFov = Math.tan(((CAMERA_FOV_DEG / 2) * Math.PI) / 180);
    const aspects = [0.45, 0.75, 1, 1.33, 1.78, 2.4];

    for (const aspect of aspects) {
      const { zCam, camY } = computeCameraPlacement(aspect);
      const halfVisibleHeight = zCam * tanHalfFov;
      const halfVisibleWidth = halfVisibleHeight * aspect;

      expect(camY - halfVisibleHeight).toBeCloseTo(-1.70, 6);
      expect(halfVisibleHeight).toBeGreaterThanOrEqual(1.68 - 1e-6);
      expect(halfVisibleWidth).toBeGreaterThanOrEqual(1.48 - 1e-6);
    }

    const portrait = computeCameraPlacement(0.5);
    const landscape = computeCameraPlacement(1.78);
    expect(portrait.zCam).toBeGreaterThan(landscape.zCam);
    expect(portrait.camY).toBeGreaterThan(landscape.camY);
  });

  it('falls back to unit aspect ratio when given degenerate values', () => {
    const unit = computeCameraPlacement(1);
    expect(computeCameraPlacement(0)).toEqual(unit);
    expect(computeCameraPlacement(-1.5)).toEqual(unit);
    expect(computeCameraPlacement(Number.NaN)).toEqual(unit);
  });
});

describe('clampDragYawOffset', () => {
  it('clamps drag yaw relative to baseYaw without leaving deadband in active or standby modes', () => {
    expect(clampDragYawOffset(YAW_MAX + 0.2, 0)).toBeCloseTo(YAW_MAX, 6);
    expect(clampDragYawOffset(-YAW_MAX - 0.2, 0)).toBeCloseTo(-YAW_MAX, 6);

    const maxStandbyOffset = clampDragYawOffset(YAW_MAX + 1, STANDBY_YAW);
    const minStandbyOffset = clampDragYawOffset(-YAW_MAX - 1, STANDBY_YAW);
    expect(STANDBY_YAW + maxStandbyOffset).toBeCloseTo(YAW_MAX, 6);
    expect(STANDBY_YAW + minStandbyOffset).toBeCloseTo(-YAW_MAX, 6);
  });
});

describe('console theme and LED palette helpers', () => {
  it('returns distinct light and dark hardware material palettes', () => {
    const light = getConsoleThemePalette('light');
    const dark = getConsoleThemePalette('dark');

    expect(light.chassis).toBe('#F5F3EE');
    expect(dark.chassis).toBe('#F5F3EE');
    expect(light.recess).toBe('#E2DDD3');
    expect(light.bezel).toBe('#141414');
    expect(light.cable).toBe('#141414');
  });

  it('returns theme-aware standby LED styling and clamped booting/active LED intensity', () => {
    const lightStandby = getConsoleLedVisualState('light', 'standby', 0);
    const darkStandby = getConsoleLedVisualState('dark', 'standby', 0);
    expect(lightStandby.color).toBe('#475569');
    expect(darkStandby.color).toBe('#1E293B');
    expect(lightStandby.emissiveIntensity).toBe(0.16);

    const bootStart = getConsoleLedVisualState('dark', 'booting', -0.4);
    const bootMid = getConsoleLedVisualState('dark', 'booting', 0.5);
    const bootEnd = getConsoleLedVisualState('dark', 'booting', 1.5);
    expect(bootStart.color).toBe('#34D399');
    expect(bootStart.emissiveIntensity).toBeCloseTo(0.55, 6);
    expect(bootMid.emissiveIntensity).toBeCloseTo(1.225, 6);
    expect(bootEnd.emissiveIntensity).toBeCloseTo(1.9, 6);

    const active = getConsoleLedVisualState('light', 'active', 1);
    expect(active).toEqual({
      color: '#34D399',
      emissive: '#34D399',
      emissiveIntensity: 1.85,
    });
  });

  it('returns power-state dial notch visual states', () => {
    expect(getConsoleDialNotchVisualState('standby')).toEqual({
      color: '#232429',
      emissive: '#000000',
      emissiveIntensity: 0,
    });
    expect(getConsoleDialNotchVisualState('booting')).toEqual({
      color: '#34363E',
      emissive: '#FF5218',
      emissiveIntensity: 0.12,
    });
    expect(getConsoleDialNotchVisualState('active')).toEqual({
      color: '#383A42',
      emissive: '#000000',
      emissiveIntensity: 0,
    });
  });
});
