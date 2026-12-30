export interface LanyardPhysicsState {
  /** Horizontal displacement of the badge rig from rest (px) */
  x: number;
  /** Vertical displacement of the badge rig from rest (px) */
  y: number;
  /** Horizontal velocity (px/s) */
  vx: number;
  /** Vertical velocity (px/s) */
  vy: number;
  /** Swing angle of the card around the top clasp pivot (deg) */
  angle: number;
  /** Angular velocity (deg/s) */
  vAngle: number;
  /** 3D X-axis pitch tilt (deg) */
  tiltX: number;
  /** 3D Y-axis yaw tilt (deg) */
  tiltY: number;
}

export interface LanyardTarget {
  x: number;
  y: number;
  tiltX: number;
  tiltY: number;
}

export interface LanyardCurveGeometry {
  /** Quadratic Bezier SVG path string from top anchor to rotated clasp collar */
  path: string;
  anchorX: number;
  anchorY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
}

export const LANYARD_REST_STATE: LanyardPhysicsState = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  vAngle: 0,
  tiltX: 0,
  tiltY: 0,
};

export const LANYARD_BOUNDS = {
  maxX: 250,
  maxY: 165,
  minY: -115,
  maxAngle: 36,
  maxTilt: 16,
} as const;

/**
 * Generous, smooth elastic reach so the ID card moves freely without jitter.
 */
export function applyElasticDragOffset(rawX: number, rawY: number): { x: number; y: number } {
  const soften = (value: number, limit: number): number => {
    const abs = Math.abs(value);
    if (abs <= limit * 0.78) return value;
    const base = limit * 0.78;
    const excess = abs - base;
    const damped = base + (limit - base) * Math.tanh(excess / (limit * 0.8));
    return Math.sign(value) * damped;
  };

  const x = soften(rawX, LANYARD_BOUNDS.maxX);
  const y =
    rawY >= 0
      ? soften(rawY, LANYARD_BOUNDS.maxY)
      : soften(rawY, Math.abs(LANYARD_BOUNDS.minY));

  return { x, y };
}

/**
 * Advances the dt-normalized spring-pendulum physics by `dtSeconds`.
 */
export function stepLanyardPhysics(
  state: LanyardPhysicsState,
  dtSeconds: number,
  isDragging: boolean,
  target: LanyardTarget
): LanyardPhysicsState {
  const dt = Math.min(Math.max(dtSeconds, 0.001), 0.032);

  if (isDragging) {
    const followRate = 1 - Math.exp(-34 * dt);
    const nextX = state.x + (target.x - state.x) * followRate;
    const nextY = state.y + (target.y - state.y) * followRate;
    const vx = (nextX - state.x) / dt;
    const vy = (nextY - state.y) / dt;

    const desiredAngle = clamp(
      -nextX * 0.13 - vx * 0.011,
      -LANYARD_BOUNDS.maxAngle,
      LANYARD_BOUNDS.maxAngle
    );
    const angleRate = 1 - Math.exp(-16 * dt);
    const nextAngle = state.angle + (desiredAngle - state.angle) * angleRate;
    const vAngle = (nextAngle - state.angle) / dt;

    const desiredTiltY = clamp(
      target.tiltY + vx * 0.013,
      -LANYARD_BOUNDS.maxTilt,
      LANYARD_BOUNDS.maxTilt
    );
    const desiredTiltX = clamp(
      target.tiltX - vy * 0.01,
      -LANYARD_BOUNDS.maxTilt,
      LANYARD_BOUNDS.maxTilt
    );
    const tiltRate = 1 - Math.exp(-14 * dt);

    return {
      x: nextX,
      y: nextY,
      vx,
      vy,
      angle: nextAngle,
      vAngle,
      tiltX: state.tiltX + (desiredTiltX - state.tiltX) * tiltRate,
      tiltY: state.tiltY + (desiredTiltY - state.tiltY) * tiltRate,
    };
  }

  // Weighted damped spring-pendulum when released
  const kPos = 128;
  const dPos = 8.4;
  const ax = -kPos * (state.x - target.x) - dPos * state.vx;
  const ay = -kPos * (state.y - target.y) - dPos * state.vy;

  const vx = state.vx + ax * dt;
  const vy = state.vy + ay * dt;
  const x = state.x + vx * dt;
  const y = state.y + vy * dt;

  // Coupled angular pendulum swing around the clasp pivot
  const kAngle = 84;
  const dAngle = 5.2;
  const targetAngle = clamp(-x * 0.11, -LANYARD_BOUNDS.maxAngle, LANYARD_BOUNDS.maxAngle);
  const aAngle =
    -kAngle * (state.angle - targetAngle) - dAngle * state.vAngle + ax * 0.016;

  const vAngle = state.vAngle + aAngle * dt;
  const angle = clamp(
    state.angle + vAngle * dt,
    -LANYARD_BOUNDS.maxAngle,
    LANYARD_BOUNDS.maxAngle
  );

  const tiltRate = 1 - Math.exp(-11 * dt);
  const tiltX = state.tiltX + (target.tiltX - state.tiltX) * tiltRate;
  const tiltY = state.tiltY + (target.tiltY - state.tiltY) * tiltRate;

  return { x, y, vx, vy, angle, vAngle, tiltX, tiltY };
}

/**
 * Returns true when the badge has settled cleanly at rest so rAF can sleep.
 */
export function isLanyardSettled(
  state: LanyardPhysicsState,
  target: LanyardTarget
): boolean {
  return (
    Math.abs(state.x - target.x) < 0.06 &&
    Math.abs(state.y - target.y) < 0.06 &&
    Math.abs(state.vx) < 0.2 &&
    Math.abs(state.vy) < 0.2 &&
    Math.abs(state.angle) < 0.05 &&
    Math.abs(state.vAngle) < 0.2 &&
    Math.abs(state.tiltX - target.tiltX) < 0.05 &&
    Math.abs(state.tiltY - target.tiltY) < 0.05
  );
}

/**
 * Computes the exact stage coordinates of the metal clasp collar (local offset 0, -collarOffset)
 * after the badge rig is translated and rotated, so the lanyard ribbon stays mathematically
 * locked into the clasp at every swing angle.
 */
export function computeClaspCollarPoint(
  anchorX: number,
  restY: number,
  offsetX: number,
  offsetY: number,
  angleDeg: number,
  collarOffset = 24
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: anchorX + offsetX + collarOffset * Math.sin(rad),
    y: restY + offsetY - collarOffset * Math.cos(rad),
  };
}

/**
 * Computes the smooth curved lanyard SVG path from the very top edge down
 * directly into the rotated clasp collar.
 */
export function computeLanyardCurve(
  anchorX: number,
  restY: number,
  offsetX: number,
  offsetY: number,
  angleDeg = 0
): LanyardCurveGeometry {
  const anchorY = -6;
  const collar = computeClaspCollarPoint(anchorX, restY, offsetX, offsetY, angleDeg);
  const endX = collar.x;
  const endY = Math.max(24, collar.y);

  const slack = offsetY < 0 ? Math.min(40, Math.abs(offsetY) * 0.45) : 0;
  const bowDirection = offsetX >= 0 ? -1 : 1;
  const ctrlX = anchorX + (endX - anchorX) * 0.36 + bowDirection * slack * 0.55;
  const ctrlY = anchorY + (endY - anchorY) * 0.56 + slack * 0.35;

  return {
    path: `M ${anchorX.toFixed(1)} ${anchorY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    anchorX,
    anchorY,
    ctrlX,
    ctrlY,
    endX,
    endY,
  };
}

/**
 * Generates a deterministic 21x21 QR matrix with 3-corner finder patterns.
 */
export function generateBadgeQrMatrix(seedText: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const inBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        grid[rr][cc] = inBox && (inBorder || inCenter);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue;
      hash ^= hash << 13;
      hash ^= hash >>> 17;
      hash ^= hash << 5;
      grid[r][c] = (hash & 1) === 1;
    }
  }

  return grid;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
