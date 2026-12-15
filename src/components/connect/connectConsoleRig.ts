import { CONSOLE_ACTIONS, type ConsolePowerState } from './connectConsoleModel';

export type ConsoleTheme = 'light' | 'dark';

export type PressableControlKey =
  | 'power'
  | 'dpad-up'
  | 'dpad-down'
  | 'dpad-left'
  | 'dpad-right'
  | 'dpad-ok'
  | 'btn-email'
  | 'btn-linkedin'
  | 'btn-github'
  | 'dial';

export type InteractiveTargetKey = PressableControlKey | 'screen' | 'body';

export interface ThemePalette {
  chassis: string;
  bezel: string;
  recess: string;
  button: string;
  okButton: string;
  dial: string;
  dialCap: string;
  detail: string;
  cableCollar: string;
  cable: string;
}

export interface LedVisualState {
  color: string;
  emissive: string;
  emissiveIntensity: number;
}

export interface DialNotchVisualState {
  color: string;
  emissive: string;
  emissiveIntensity: number;
}

export interface SpringStepResult {
  value: number;
  velocity: number;
  settled: boolean;
}

export interface CameraPlacement {
  zCam: number;
  camY: number;
}

export const THEME_PALETTES: Record<ConsoleTheme, ThemePalette> = {
  light: {
    chassis: '#FF6B35',
    bezel: '#151518',
    recess: '#D9440D',
    button: '#222328',
    okButton: '#2C2D34',
    dial: '#222328',
    dialCap: '#1A1B20',
    detail: '#1A1A1E',
    cableCollar: '#1E1E23',
    cable: '#18181C',
  },
  dark: {
    chassis: '#FF6328',
    bezel: '#121215',
    recess: '#C93D0A',
    button: '#1F2025',
    okButton: '#292A30',
    dial: '#1F2025',
    dialCap: '#16171B',
    detail: '#16161A',
    cableCollar: '#1A1A1F',
    cable: '#141418',
  },
};

export const DRAG_THRESHOLD_PX = 6;
export const YAW_MAX = 0.73; // ±42°
export const PITCH_MAX = 0.45; // ±26°
export const HOVER_PARALLAX_RAD = (6 * Math.PI) / 180;
export const STANDBY_YAW = -0.16;
export const STANDBY_ROLL = 0.08;
export const CAMERA_FOV_DEG = 34;
export const CAMERA_BOTTOM_ANCHOR_Y = -2.22;
export const CABLE_BOTTOM_ANCHOR_Y = -2.3;
export const THROTTLED_FRAME_MS = 1000 / 24;
export const DIAL_STEP_RAD = Math.PI / 4;

export const SCREEN_CENTER_Y = 0.42;
export const DPAD_CENTER_X = -0.58;
export const DPAD_CENTER_Y = -0.52;
export const DIAL_CENTER_X = 0.56;
export const DIAL_CENTER_Y = -0.68;
export const SPEAKER_DOTS_CENTER_Y = -1.105;
export const SPEAKER_DOTS_ROW_STEP = 0.052;

const MAX_SPRING_SUB_DT = 1 / 120;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function normalizeActionIndex(index: number): number {
  const len = CONSOLE_ACTIONS.length;
  return ((index % len) + len) % len;
}

/**
 * Clamp drag yaw offset relative to `baseYaw` so `baseYaw + offset` stays strictly
 * within `[-YAW_MAX, YAW_MAX]` without creating a deadband at full drag.
 */
export function clampDragYawOffset(offset: number, baseYaw: number): number {
  return clamp(offset, -YAW_MAX - baseYaw, YAW_MAX - baseYaw);
}

/**
 * Substepped semi-implicit Euler damped spring integrator.
 * Keeps `stiffness * subDt^2` and `damping * subDt` bounded so slow frames (`dt = 0.05`)
 * remain unconditionally stable even under high drag stiffness (`380`).
 */
export function stepSpring(
  current: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): SpringStepResult {
  if (Math.abs(target - current) < 0.0005 && Math.abs(velocity) < 0.001) {
    return { value: target, velocity: 0, settled: true };
  }
  if (!Number.isFinite(dt) || dt <= 0) {
    return { value: current, velocity, settled: false };
  }

  const steps = Math.max(1, Math.ceil(dt / MAX_SPRING_SUB_DT));
  const subDt = dt / steps;
  let value = current;
  let vel = velocity;

  for (let i = 0; i < steps; i++) {
    const accel = (target - value) * stiffness - vel * damping;
    vel += accel * subDt;
    value += vel * subDt;
    if (Math.abs(target - value) < 0.0004 && Math.abs(vel) < 0.001) {
      return { value: target, velocity: 0, settled: true };
    }
  }

  return { value, velocity: vel, settled: false };
}

/**
 * Compute camera Z distance and Y position so the console stays framed across both
 * portrait and landscape viewports with the bottom edge anchored near `y = -2.22`.
 */
export function computeCameraPlacement(aspect: number): CameraPlacement {
  const tanHalfFov = Math.tan(((CAMERA_FOV_DEG / 2) * Math.PI) / 180);
  const requiredZForHeight = 1.95 / tanHalfFov;
  const safeAspect = Number.isFinite(aspect) && aspect > 0.1 ? aspect : 1;
  const requiredZForWidth = 1.58 / (tanHalfFov * safeAspect);
  const zCam = Math.max(requiredZForHeight, requiredZForWidth);
  const halfVisibleHeight = zCam * tanHalfFov;
  const camY = CAMERA_BOTTOM_ANCHOR_Y + halfVisibleHeight;
  return { zCam, camY };
}

export function getConsoleThemePalette(theme: ConsoleTheme): ThemePalette {
  return THEME_PALETTES[theme];
}

export function getConsoleLedVisualState(
  theme: ConsoleTheme,
  powerState: ConsolePowerState,
  bootProgress: number,
): LedVisualState {
  if (powerState === 'standby') {
    return {
      color: theme === 'light' ? '#475569' : '#1E293B',
      emissive: '#334155',
      emissiveIntensity: 0.16,
    };
  }
  if (powerState === 'booting') {
    const progress = Number.isFinite(bootProgress) ? clamp(bootProgress, 0, 1) : 0;
    return {
      color: '#34D399',
      emissive: '#34D399',
      emissiveIntensity: 0.55 + 1.35 * progress,
    };
  }
  return {
    color: '#34D399',
    emissive: '#34D399',
    emissiveIntensity: 1.85,
  };
}

export function getConsoleDialNotchVisualState(
  powerState: ConsolePowerState,
): DialNotchVisualState {
  if (powerState === 'standby') {
    return {
      color: '#64748B',
      emissive: '#000000',
      emissiveIntensity: 0,
    };
  }
  if (powerState === 'booting') {
    return {
      color: '#60A5FA',
      emissive: '#3B82F6',
      emissiveIntensity: 0.35,
    };
  }
  return {
    color: '#34D399',
    emissive: '#34D399',
    emissiveIntensity: 0.45,
  };
}
