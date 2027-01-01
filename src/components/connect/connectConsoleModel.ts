import { PERSONAL_INFO } from '../../config/portfolioData';

export const COLLABORATION_AREAS = [
  'Hackathon Teams',
  'AI & Agentic Prototypes',
  'Full-Stack Web Apps',
  'Systems & Security',
] as const;

export type CollaborationArea = (typeof COLLABORATION_AREAS)[number];

export const CONNECT_TOPICS = ['General', ...COLLABORATION_AREAS] as const;

export type ConnectTopic = (typeof CONNECT_TOPICS)[number];

export type ConsolePowerState = 'standby' | 'booting' | 'active';

export type ConsoleActionId = 'email' | 'copy' | 'github' | 'linkedin';
export type ConsoleTriggerId = ConsoleActionId | 'instagram';

export interface ConsoleActionItem {
  id: ConsoleActionId;
  label: string;
  sublabel: string;
}

export const CONSOLE_ACTIONS: readonly ConsoleActionItem[] = [
  {
    id: 'email',
    label: 'Send Email',
    sublabel: PERSONAL_INFO.contact.email,
  },
  {
    id: 'copy',
    label: 'Copy Email',
    sublabel: 'Copy address to clipboard',
  },
  {
    id: 'github',
    label: 'GitHub',
    sublabel: PERSONAL_INFO.contact.github.replace(/^https?:\/\//, ''),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    sublabel: PERSONAL_INFO.contact.linkedin.replace(/^https?:\/\/(www\.)?/, ''),
  },
];

export const SCREEN_WIDTH = 1024;
export const SCREEN_HEIGHT = 768;

export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ScreenRowRect extends ScreenRect {
  actionId: ConsoleActionId;
  index: number;
}

const ROW_START_X = 56;
const ROW_START_Y = 252;
const ROW_WIDTH = 912;
const ROW_HEIGHT = 186;
const ROW_GAP = 28;
export const CONSOLE_PAGE_SIZE = 2;

export const SCREEN_ROW_RECTS: readonly ScreenRowRect[] = [0, 1].map(
  (slotIndex) => ({
    actionId: CONSOLE_ACTIONS[slotIndex].id,
    index: slotIndex,
    x: ROW_START_X,
    y: ROW_START_Y + slotIndex * (ROW_HEIGHT + ROW_GAP),
    width: ROW_WIDTH,
    height: ROW_HEIGHT,
  }),
);

export const PAGE_TOGGLE_RECT: ScreenRect = {
  x: 804,
  y: 144,
  width: 164,
  height: 40,
};

export const CLEAR_PROJECT_RECT: ScreenRect = {
  x: 760,
  y: 56,
  width: 208,
  height: 62,
};

export interface ConnectMailDraft {
  mailSubject: string;
  mailBody: string;
  mailtoHref: string;
}

export type ScreenHitResult =
  | { type: 'row'; actionId: ConsoleActionId; index: number }
  | { type: 'clear-project' }
  | { type: 'toggle-page' }
  | null;

import {
  ARCADE_GAMES,
  ARCADE_H,
  ARCADE_W,
  BRICK_BALL_R,
  BRICK_PAD_H,
  BRICK_PAD_W,
  FLAPPY_GAP_H,
  FLAPPY_GATE_W,
  FLAPPY_PLAYER_R,
  FLAPPY_PLAYER_X,
  PONG_BALL_R,
  PONG_PADDLE_H,
  PONG_PADDLE_W,
  SNAKE_COLS,
  SNAKE_ROWS,
  createInitialSnakeState,
  spawnSnakeFood,
  stepMiniSnake,
  turnSnakeDir,
  type ActiveArcadeState,
  type BrickBreakState,
  type FlappyState,
  type MiniSnakePoint,
  type MiniSnakeState,
  type PongState,
} from './connectArcadeGames';

export {
  SNAKE_COLS,
  SNAKE_ROWS,
  createInitialSnakeState,
  spawnSnakeFood,
  stepMiniSnake,
  turnSnakeDir,
  type ActiveArcadeState,
  type MiniSnakePoint,
  type MiniSnakeState,
};

export type ConsoleControlMode = 'hardware' | 'arcade' | 'navigation';
export type ConsoleScreenPalette = 'cream' | 'arcade' | 'orange';

export interface ConsoleScreenRenderParams {
  powerState: ConsolePowerState;
  bootProgress: number;
  selectedIndex: number;
  activeTopic: ConnectTopic;
  projectTitle?: string;
  copyStatus: 'idle' | 'copied' | 'failed';
  theme: 'light' | 'dark';
  hoveredActionId?: ConsoleActionId | null;
  hoveredClearProject?: boolean;
  pulsePhase?: number;
  screenPalette?: ConsoleScreenPalette;
  showTopicPill?: boolean;
  osdToast?: string | null;
  snakeGame?: MiniSnakeState | null;
  arcadeMenuIndex?: number | null;
  arcadeGame?: ActiveArcadeState | null;
}

const FONT_SANS =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FONT_MONO =
  "'JetBrains Mono', 'SFMono-Regular', ui-monospace, Menlo, Consolas, monospace";

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function normalizeIndex(index: number, length: number): number {
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return ((safe % length) + length) % length;
}

export function getVisibleConsoleActions(selectedIndex: number): {
  page: number;
  totalPages: number;
  items: readonly { action: ConsoleActionItem; index: number }[];
} {
  const safeIdx = normalizeIndex(selectedIndex, CONSOLE_ACTIONS.length);
  const page = Math.floor(safeIdx / CONSOLE_PAGE_SIZE);
  const totalPages = Math.ceil(CONSOLE_ACTIONS.length / CONSOLE_PAGE_SIZE);
  const start = page * CONSOLE_PAGE_SIZE;
  const items = CONSOLE_ACTIONS.slice(start, start + CONSOLE_PAGE_SIZE).map(
    (action, offset) => ({ action, index: start + offset }),
  );
  return { page, totalPages, items };
}

function isPointInRect(x: number, y: number, rect: ScreenRect): boolean {
  return (
    x >= rect.x &&
    x <= rect.x + rect.width &&
    y >= rect.y &&
    y <= rect.y + rect.height
  );
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateTextToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (maxWidth <= 0) return '…';
  if (ctx.measureText(text).width <= maxWidth) return text;

  const ellipsis = '…';
  let trimmed = text;
  while (trimmed.length > 0 && ctx.measureText(`${trimmed}${ellipsis}`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}${ellipsis}`;
}

/**
 * Builds the subject, body, and encoded `mailto:` link for the active topic and optional project context.
 */
export function buildConnectMailDraft(
  email: string,
  topic: ConnectTopic,
  projectTitle?: string,
): ConnectMailDraft {
  const cleanProject = projectTitle?.trim();
  const area = topic === 'General' ? undefined : topic;

  let mailSubject: string;
  let mailBody: string;

  if (cleanProject) {
    mailSubject = `Discussing ${cleanProject}${area ? ` (${area})` : ''}`;
    mailBody = `Hey Siddartha,\n\nI saw your work on ${cleanProject} and would like to connect${area ? ` around ${area}` : ''}.`;
  } else if (area) {
    mailSubject = `Collaborating on ${area}`;
    mailBody = `Hey Siddartha,\n\nI’d like to connect around ${area}.`;
  } else {
    mailSubject = 'Let’s Collaborate';
    mailBody = '';
  }

  const mailtoHref = mailBody
    ? `mailto:${email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`
    : `mailto:${email}?subject=${encodeURIComponent(mailSubject)}`;

  return { mailSubject, mailBody, mailtoHref };
}

/**
 * Cycles through `CONNECT_TOPICS` (`General` plus collaboration areas) with wrap-around.
 */
export function cycleConnectTopic(
  current: ConnectTopic,
  delta: 1 | -1,
): ConnectTopic {
  const index = CONNECT_TOPICS.indexOf(current);
  const safeIndex = index === -1 ? 0 : index;
  const nextIndex = normalizeIndex(safeIndex + delta, CONNECT_TOPICS.length);
  return CONNECT_TOPICS[nextIndex];
}

/**
 * Moves the console row selection cursor with wrap-around across all actions.
 */
export function moveConsoleSelection(
  currentIndex: number,
  delta: 1 | -1,
): number {
  return normalizeIndex(currentIndex + delta, CONSOLE_ACTIONS.length);
}

export interface ConnectHintInput {
  area?: CollaborationArea;
  projectTitle?: string;
}

export interface CanvasProbeLike {
  getContext: (contextId: string) => unknown;
}

/**
 * Resolves whether an incoming project hint should auto-boot the console and which topic to select.
 */
export function resolveTopicOnHintChange(hint?: ConnectHintInput | null): {
  shouldAutoBoot: boolean;
  topic: ConnectTopic;
} {
  const hasProject = Boolean(hint?.projectTitle?.trim());
  return {
    shouldAutoBoot: hasProject,
    topic: hint?.area ?? 'General',
  };
}

/**
 * Returns the default topic to restore when a project hint is cleared.
 */
export function resolveClearHintState(): ConnectTopic {
  return 'General';
}

/**
 * Safely probes whether WebGL is available in the current environment without throwing.
 */
export function detectWebGLSupport(
  createCanvas?: () => CanvasProbeLike | null,
): boolean {
  try {
    const probe =
      createCanvas ??
      (typeof document !== 'undefined'
        ? () => document.createElement('canvas')
        : null);
    if (!probe) return false;

    const canvas = probe();
    if (!canvas || typeof canvas.getContext !== 'function') return false;

    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    // Immediately release the probe GPU context so it does not hold a WebGL slot before Three.js mounts
    const loseExt = (
      gl as { getExtension?: (name: string) => { loseContext?: () => void } | null }
    ).getExtension?.('WEBGL_lose_context');
    loseExt?.loseContext?.();
    return true;
  } catch {
    return false;
  }
}

/**
 * Maps Three.js bottom-up UV coordinates `[0..1]` onto top-down OLED canvas targets.
 */
export function hitTestScreenUv(
  u: number,
  v: number,
  hasProjectHint: boolean,
  selectedIndex = 0,
): ScreenHitResult {
  if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 1 || v < 0 || v > 1) {
    return null;
  }

  const x = u * SCREEN_WIDTH;
  const y = (1 - v) * SCREEN_HEIGHT;

  if (hasProjectHint && isPointInRect(x, y, CLEAR_PROJECT_RECT)) {
    return { type: 'clear-project' };
  }

  if (isPointInRect(x, y, PAGE_TOGGLE_RECT)) {
    return { type: 'toggle-page' };
  }

  const { items } = getVisibleConsoleActions(selectedIndex);
  for (let slot = 0; slot < SCREEN_ROW_RECTS.length; slot++) {
    const rect = SCREEN_ROW_RECTS[slot];
    const item = items[slot];
    if (rect && item && isPointInRect(x, y, rect)) {
      return { type: 'row', actionId: item.action.id, index: item.index };
    }
  }

  return null;
}

function drawOledBackground(
  ctx: CanvasRenderingContext2D,
  _theme: 'light' | 'dark',
): void {
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
}

function drawStandbyState(
  ctx: CanvasRenderingContext2D,
  _pulsePhase: number | undefined,
): void {
  // Pure unpowered obsidian OLED glass — zero text or graphics when power supply is unplugged
  ctx.fillStyle = '#030406';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  const depthGrad = ctx.createRadialGradient(
    SCREEN_WIDTH * 0.78,
    SCREEN_HEIGHT * 0.16,
    24,
    SCREEN_WIDTH * 0.52,
    SCREEN_HEIGHT * 0.48,
    SCREEN_WIDTH * 0.85,
  );
  depthGrad.addColorStop(0, '#0C0F15');
  depthGrad.addColorStop(0.42, '#06080C');
  depthGrad.addColorStop(1, '#020305');
  ctx.fillStyle = depthGrad;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

const BOOT_SPARKS: readonly {
  angle: number;
  dist: number;
  size: number;
  color: string;
}[] = [
  { angle: -2.65, dist: 195, size: 11, color: '#FF4D1A' },
  { angle: -2.1, dist: 165, size: 8, color: '#FFFDF9' },
  { angle: -1.45, dist: 185, size: 9, color: '#FF825C' },
  { angle: -0.92, dist: 170, size: 12, color: '#FF4D1A' },
  { angle: -0.35, dist: 215, size: 8, color: '#34D399' },
  { angle: 0.18, dist: 190, size: 11, color: '#FFFDF9' },
  { angle: 0.62, dist: 175, size: 9, color: '#FF4D1A' },
  { angle: 1.12, dist: 160, size: 10, color: '#FF825C' },
  { angle: 1.85, dist: 178, size: 8, color: '#FFFDF9' },
  { angle: 2.38, dist: 192, size: 11, color: '#FF4D1A' },
  { angle: 2.86, dist: 184, size: 9, color: '#34D399' },
  { angle: 3.12, dist: 212, size: 8, color: '#FF825C' },
];

function drawCrtScanlines(ctx: CanvasRenderingContext2D, alpha: number): void {
  if (alpha <= 0) return;
  ctx.save();
  // Dark optical scanline troughs preserve deep OLED contrast instead of washing out blacks
  const darkAlpha = Math.min(0.28, alpha * 2.4);
  ctx.fillStyle = `rgba(0, 0, 0, ${darkAlpha.toFixed(3)})`;
  for (let y = 0; y < SCREEN_HEIGHT; y += 6) {
    ctx.fillRect(0, y, SCREEN_WIDTH, 2);
  }
  ctx.restore();
}

function drawViewfinderCorners(
  ctx: CanvasRenderingContext2D,
  inset: number,
  arm: number,
  color: string,
  alpha: number,
): void {
  if (alpha <= 0) return;
  const r = SCREEN_WIDTH - inset;
  const b = SCREEN_HEIGHT - inset;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'square';

  // Top-left
  ctx.beginPath();
  ctx.moveTo(inset, inset + arm);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + arm, inset);
  ctx.stroke();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(r - arm, inset);
  ctx.lineTo(r, inset);
  ctx.lineTo(r, inset + arm);
  ctx.stroke();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(inset, b - arm);
  ctx.lineTo(inset, b);
  ctx.lineTo(inset + arm, b);
  ctx.stroke();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(r - arm, b);
  ctx.lineTo(r, b);
  ctx.lineTo(r, b - arm);
  ctx.stroke();

  ctx.restore();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
): void {
  if (alpha <= 0 || radius <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGameTileBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  glyph: string,
  bg: string,
  shadowColor: string,
  fg: string,
): void {
  const half = size / 2;
  // Crisp tactile bottom-bevel shadow (retro cartridge keycap look)
  ctx.fillStyle = shadowColor;
  drawRoundedRectPath(ctx, x - half, y - half + 8, size, size, 22);
  ctx.fill();

  // Main keycap tile face
  ctx.fillStyle = bg;
  drawRoundedRectPath(ctx, x - half, y - half, size, size, 22);
  ctx.fill();

  // Subtle top highlight bevel
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, x - half + 2, y - half + 2, size - 4, size - 4, 20);
  ctx.stroke();

  // Bold geometric letterform
  ctx.fillStyle = fg;
  ctx.font = `800 66px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, x, y + 3);
}

function drawBootingState(
  ctx: CanvasRenderingContext2D,
  bootProgress: number,
  _theme: 'light' | 'dark',
): void {
  const progress = clamp01(bootProgress);
  const cx = SCREEN_WIDTH / 2;
  const cy = SCREEN_HEIGHT / 2;

  // Base deep arcade obsidian glass
  ctx.fillStyle = '#090A0D';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  // Stage 1: CRT Phosphor Power Beam Wake (0.00 -> 0.16)
  if (progress < 0.16) {
    const p = progress / 0.16;
    const beamPhase = clamp01(p / 0.48);
    const openPhase = clamp01((p - 0.38) / 0.62);

    const beamW = 22 + (SCREEN_WIDTH - 64) * easeOutCubic(beamPhase);
    const beamH = 6 + (SCREEN_HEIGHT - 20) * easeInOutCubic(openPhase);
    const y0 = cy - beamH / 2;

    if (openPhase > 0.02) {
      // Expanding dark-arcade viewport lit by radial orange glow
      ctx.fillStyle = '#111218';
      ctx.fillRect(cx - beamW / 2, y0, beamW, beamH);

      const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 420);
      glow.addColorStop(0, `rgba(255, 77, 26, ${(0.34 * (1 - openPhase * 0.35)).toFixed(3)})`);
      glow.addColorStop(0.55, 'rgba(255, 77, 26, 0.08)');
      glow.addColorStop(1, 'rgba(17, 18, 24, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - beamW / 2, y0, beamW, beamH);

      // Top & bottom luminous CRT scan seams
      ctx.fillStyle = `rgba(255, 130, 92, ${(0.9 - openPhase * 0.5).toFixed(3)})`;
      ctx.fillRect(cx - beamW / 2, y0, beamW, 3);
      ctx.fillRect(cx - beamW / 2, y0 + beamH - 3, beamW, 3);
    }

    // Blazing horizontal wake filament fading as viewport opens
    const coreAlpha = 1 - openPhase * 0.85;
    ctx.save();
    ctx.globalAlpha = clamp01(coreAlpha);
    ctx.fillStyle = '#FF4D1A';
    ctx.fillRect(cx - beamW / 2, cy - 8, beamW, 16);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(cx - beamW / 2 + 12, cy - 2.5, Math.max(0, beamW - 24), 5);
    ctx.restore();

    drawViewfinderCorners(ctx, 42, 28, '#FFFDF9', openPhase * 0.65);
    return;
  }

  // Persistent arcade charcoal display + warm center glow + crisp CRT scanlines
  ctx.fillStyle = '#111218';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  const ambientGlow = ctx.createRadialGradient(cx, cy - 40, 24, cx, cy - 20, 480);
  ambientGlow.addColorStop(0, 'rgba(255, 77, 26, 0.20)');
  ambientGlow.addColorStop(0.52, 'rgba(255, 77, 26, 0.06)');
  ambientGlow.addColorStop(1, 'rgba(17, 18, 24, 0)');
  ctx.fillStyle = ambientGlow;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  // Subtle retro dot-matrix grid for authentic handheld screen feel
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 249, 0.035)';
  for (let gx = 48; gx < SCREEN_WIDTH - 40; gx += 40) {
    for (let gy = 48; gy < SCREEN_HEIGHT - 40; gy += 40) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }
  ctx.restore();

  drawCrtScanlines(ctx, 0.025);
  drawViewfinderCorners(ctx, 42, 28, 'rgba(255, 253, 249, 0.7)', 0.9);

  // Top retro HUD status bar
  ctx.font = `700 15px ${FONT_MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FF825C';
  ctx.fillText('● PWR ON', 72, 74);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 253, 249, 0.56)';
  ctx.fillText('KS-04 // REV 2.6', SCREEN_WIDTH - 72, 74);

  // Emblem vertical lift smoothly shifts up when the chunky loading bar enters at 0.50
  const shiftP = easeInOutCubic((progress - 0.50) / 0.14);
  const logoCenterY = cy - 16 - shiftP * 78;

  // Stage 2: Interlocking K & S Game-Cartridge Tile Drop + Pixel Spark Burst (0.16 -> 0.54)
  const dropP = clamp01((progress - 0.16) / 0.20);
  const easedDrop = easeOutBack(dropP);
  const kOffsetY = -120 * (1 - easedDrop);
  const sOffsetY = 120 * (1 - easedDrop);
  const tileAlpha = clamp01(dropP * 1.8);

  // Impact halo ring right when the tiles lock together (~0.32 -> 0.56)
  if (progress >= 0.30 && progress < 0.62) {
    const ringP = (progress - 0.30) / 0.32;
    ctx.save();
    ctx.globalAlpha = clamp01((1 - ringP) * 0.65);
    ctx.strokeStyle = '#FF4D1A';
    ctx.lineWidth = Math.max(1, 7 * (1 - ringP));
    ctx.beginPath();
    ctx.arc(cx, logoCenterY, 72 + easeOutCubic(ringP) * 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Radial pixel diamond burst
  if (progress >= 0.30 && progress < 0.64) {
    const burstP = (progress - 0.30) / 0.34;
    const easeBurst = easeOutCubic(burstP);
    const sparkAlpha = 1 - Math.pow(burstP, 1.5);
    for (const spark of BOOT_SPARKS) {
      const dist = 48 + spark.dist * easeBurst;
      const sx = cx + Math.cos(spark.angle) * dist;
      const sy = logoCenterY + Math.sin(spark.angle) * dist * 0.86;
      const sSize = spark.size * (1 - burstP * 0.35);
      drawDiamond(ctx, sx, sy, sSize, spark.color, sparkAlpha);
    }
  }

  // Render interlocking K + S keycap tiles
  ctx.save();
  ctx.globalAlpha = tileAlpha;
  drawGameTileBadge(ctx, cx - 64, logoCenterY + kOffsetY, 108, 'K', '#FF4D1A', '#9A2406', '#FFFDF9');
  drawGameTileBadge(ctx, cx + 64, logoCenterY + sOffsetY, 108, 'S', '#FFFDF9', '#C8C1B4', '#141414');
  ctx.restore();

  // Brand caption pops beneath tiles
  const captionAlpha = clamp01((progress - 0.30) / 0.14);
  if (captionAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = captionAlpha;
    const capY = logoCenterY + 92;

    // Small KS-04 pill + POCKET CONSOLE
    ctx.fillStyle = '#FF4D1A';
    drawRoundedRectPath(ctx, cx - 156, capY - 14, 78, 28, 14);
    ctx.fill();

    ctx.fillStyle = '#FFFDF9';
    ctx.font = `800 14px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KS-04', cx - 117, capY + 0.5);

    ctx.fillStyle = '#F3EFE6';
    ctx.font = `700 18px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText('POCKET CONSOLE', cx - 64, capY + 1);
    ctx.restore();
  }

  // Stage 3: Game-OS Telemetry & Chunky 14-Segment Arcade Load Bar (0.52 -> 0.90)
  if (progress >= 0.50) {
    const uiIn = easeOutCubic((progress - 0.50) / 0.10);
    const loadP = clamp01((progress - 0.52) / 0.33);
    const percent = Math.min(100, Math.round(loadP * 100));
    const isReady = progress >= 0.85;

    ctx.save();
    ctx.globalAlpha = uiIn;

    // Subtle divider rule
    ctx.fillStyle = 'rgba(255, 253, 249, 0.12)';
    ctx.fillRect(152, cy + 56, SCREEN_WIDTH - 304, 1.5);

    // 3 quick retro boot status ticks
    const checks = [
      { label: 'BIOS OK', active: progress >= 0.52 },
      { label: 'LINK READY', active: progress >= 0.62 },
      { label: 'CONNECT OS', active: progress >= 0.72 },
    ];
    ctx.font = `700 14px ${FONT_MONO}`;
    ctx.textBaseline = 'middle';
    checks.forEach((item, idx) => {
      const tx = 212 + idx * 246;
      const ty = cy + 94;
      ctx.fillStyle = item.active ? '#34D399' : 'rgba(255, 253, 249, 0.24)';
      ctx.beginPath();
      ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = item.active ? '#FFFDF9' : 'rgba(255, 253, 249, 0.35)';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, tx + 16, ty + 0.5);
    });

    // Chunky 14-segment arcade progress bar bezel
    const barW = 684;
    const barH = 44;
    const barX = cx - barW / 2;
    const barY = cy + 132;

    ctx.fillStyle = '#090A0D';
    ctx.strokeStyle = isReady ? '#34D399' : 'rgba(255, 253, 249, 0.38)';
    ctx.lineWidth = 2.5;
    drawRoundedRectPath(ctx, barX, barY, barW, barH, 10);
    ctx.fill();
    ctx.stroke();

    const segCount = 14;
    const innerPad = 8;
    const gap = 6;
    const segW = (barW - innerPad * 2 - gap * (segCount - 1)) / segCount;
    const segH = barH - innerPad * 2;
    const filledFloat = loadP * segCount;

    for (let i = 0; i < segCount; i++) {
      const sx = barX + innerPad + i * (segW + gap);
      const sy = barY + innerPad;
      if (i < Math.floor(filledFloat)) {
        ctx.fillStyle = isReady ? '#34D399' : '#FF4D1A';
        drawRoundedRectPath(ctx, sx, sy, segW, segH, 4);
        ctx.fill();
        // Top gloss stripe on lit arcade segment
        ctx.fillStyle = isReady ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.22)';
        ctx.fillRect(sx + 3, sy + 2, segW - 6, 4);
      } else if (i === Math.floor(filledFloat) && !isReady) {
        ctx.fillStyle = '#FF825C';
        drawRoundedRectPath(ctx, sx, sy, segW, segH, 4);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255, 253, 249, 0.08)';
        drawRoundedRectPath(ctx, sx, sy, segW, segH, 4);
        ctx.fill();
      }
    }

    // Bottom status row: LOADING... (or READY!) + crisp percentage readout
    ctx.font = `800 22px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = isReady ? '#34D399' : '#FFFDF9';
    ctx.fillText(isReady ? 'READY ▸' : 'LOADING...', barX + 4, barY + barH + 38);

    ctx.textAlign = 'right';
    ctx.fillStyle = isReady ? '#34D399' : '#FF825C';
    ctx.fillText(`${String(percent).padStart(3, ' ')}%`, barX + barW - 4, barY + barH + 38);
    ctx.restore();
  }

  // Stage 4: Crisp Cream Dual-Curtain Shutter Wipe Into Active Console UI (0.90 -> 1.00)
  if (progress >= 0.90) {
    const wipeP = easeInOutCubic((progress - 0.90) / 0.10);
    const curtainH = (SCREEN_HEIGHT / 2) * wipeP;

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, SCREEN_WIDTH, curtainH);
    ctx.fillRect(0, SCREEN_HEIGHT - curtainH, SCREEN_WIDTH, curtainH);

    // Vivid orange leading seam flashing closed into the active screen
    if (wipeP < 0.98) {
      ctx.fillStyle = '#FF4D1A';
      ctx.fillRect(0, curtainH - 4, SCREEN_WIDTH, 4);
      ctx.fillRect(0, SCREEN_HEIGHT - curtainH, SCREEN_WIDTH, 4);
    }
  }
}

/**
 * Renders the crisp retro CRT tube-collapse animation when unplugging the console (`0..1`).
 */
export function renderConsolePowerOff(
  ctx: CanvasRenderingContext2D,
  collapseProgress: number,
): void {
  const p = clamp01(collapseProgress);
  const cx = SCREEN_WIDTH / 2;
  const cy = SCREEN_HEIGHT / 2;

  ctx.save();
  try {
    const scale =
      ctx.canvas && typeof ctx.canvas.width === 'number' && ctx.canvas.width > SCREEN_WIDTH
        ? ctx.canvas.width / SCREEN_WIDTH
        : 1;
    if (scale !== 1 && typeof ctx.scale === 'function') {
      ctx.scale(scale, scale);
    }

    ctx.fillStyle = '#090A0D';
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    if (p < 0.56) {
      const vP = easeInOutCubic(p / 0.56);
      const h = Math.max(5, SCREEN_HEIGHT * (1 - vP));
      const y0 = cy - h / 2;
      ctx.fillStyle = vP < 0.65 ? '#FFFDF9' : '#FF825C';
      ctx.fillRect(0, y0, SCREEN_WIDTH, h);

      ctx.fillStyle = '#FF4D1A';
      ctx.fillRect(0, y0, SCREEN_WIDTH, 4);
      ctx.fillRect(0, y0 + h - 4, SCREEN_WIDTH, 4);
    } else {
      const hP = easeOutCubic((p - 0.56) / 0.44);
      const w = Math.max(0, SCREEN_WIDTH * (1 - hP));
      const glowAlpha = 1 - hP;
      ctx.globalAlpha = clamp01(glowAlpha);
      ctx.fillStyle = '#FF4D1A';
      ctx.fillRect(cx - w / 2, cy - 6, w, 12);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(cx - w / 2, cy - 2.5, w, 5);

      if (w < 120) {
        const sparkR = (1 - hP) * 26;
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(cx, cy, sparkR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } finally {
    ctx.restore();
  }
}

function drawBadgePill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  colors: { fill: string; stroke: string; text: string },
): void {
  ctx.fillStyle = colors.fill;
  ctx.strokeStyle = colors.stroke;
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, x, y, width, height, height / 2);
  ctx.fill();
  ctx.stroke();

  // Subtle top bevel sheen inside the tactile badge pill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(x + height * 0.42, y + 2, Math.max(8, width - height * 0.84), 1.5);

  ctx.fillStyle = colors.text;
  ctx.font = `800 17px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + height / 2 + 0.5);
}

function resolvePaletteColors(palette: ConsoleScreenPalette): {
  bg: string;
  ink: string;
  subInk: string;
  divider: string;
  rowFill: string;
  rowStroke: string;
  rowSelectedFill: string;
  rowSelectedStroke: string;
  pillFill: string;
  pillStroke: string;
  pillText: string;
  accent: string;
  isDark: boolean;
} {
  if (palette === 'arcade') {
    return {
      bg: '#111218',
      ink: '#FFFDF9',
      subInk: '#E5E1D8',
      divider: 'rgba(255, 253, 249, 0.2)',
      rowFill: 'rgba(255, 253, 249, 0.09)',
      rowStroke: 'rgba(255, 253, 249, 0.22)',
      rowSelectedFill: 'rgba(255, 77, 26, 0.24)',
      rowSelectedStroke: '#FF4D1A',
      pillFill: 'rgba(255, 253, 249, 0.14)',
      pillStroke: 'rgba(255, 253, 249, 0.32)',
      pillText: '#FFFDF9',
      accent: '#FF7B50',
      isDark: true,
    };
  }
  if (palette === 'orange') {
    return {
      bg: '#FF4D1A',
      ink: '#FFFDF9',
      subInk: '#FFFDF9',
      divider: 'rgba(255, 253, 249, 0.34)',
      rowFill: '#FAF7F0',
      rowStroke: 'rgba(20, 20, 20, 0.16)',
      rowSelectedFill: '#FFFDF9',
      rowSelectedStroke: '#141414',
      pillFill: 'rgba(20, 20, 20, 0.22)',
      pillStroke: 'rgba(255, 253, 249, 0.45)',
      pillText: '#FFFDF9',
      accent: '#141414',
      isDark: false,
    };
  }
  return {
    bg: '#F6F2E9',
    ink: '#111111',
    subInk: '#2D2A26',
    divider: 'rgba(20, 20, 20, 0.18)',
    rowFill: '#FFFDF9',
    rowStroke: 'rgba(20, 20, 20, 0.18)',
    rowSelectedFill: '#FFFDF9',
    rowSelectedStroke: '#FF4D1A',
    pillFill: '#E6DFD1',
    pillStroke: 'rgba(20, 20, 20, 0.24)',
    pillText: '#111111',
    accent: '#E03B0B',
    isDark: false,
  };
}

function drawActiveHeader(
  ctx: CanvasRenderingContext2D,
  params: ConsoleScreenRenderParams,
): void {
  const palette = params.screenPalette ?? 'cream';
  const colors = resolvePaletteColors(palette);

  // Crisp handheld OS status bar at top edge
  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : '#FF4D1A';
  ctx.beginPath();
  ctx.arc(62, 34, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : colors.subInk;
  ctx.font = `800 16px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KS-04 // CONNECT OS', 78, 34.5);

  // Right-side battery gauge + ONLINE readout
  const batX = 926;
  const batY = 26;
  ctx.strokeStyle = palette === 'orange' ? '#FFFDF9' : colors.subInk;
  ctx.lineWidth = 1.85;
  drawRoundedRectPath(ctx, batX, batY, 36, 16, 3.5);
  ctx.stroke();
  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : colors.subInk;
  ctx.fillRect(batX + 37, batY + 4.5, 3.5, 7);
  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : '#10B981';
  drawRoundedRectPath(ctx, batX + 3.5, batY + 3.5, 26, 9, 1.5);
  ctx.fill();

  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : colors.subInk;
  ctx.font = `800 16px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('ONLINE', 914, 34.5);

  ctx.fillStyle = colors.ink;
  ctx.font = `700 62px 'Nothing You Could Do', 'Caveat', ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Get in touch', 56, params.showTopicPill ? 108 : 122);

  if (params.showTopicPill) {
    const topicLabel = `TOPIC · ${params.activeTopic.toUpperCase()}`;
    ctx.font = `800 14px ${FONT_MONO}`;
    const pillW = Math.min(460, Math.max(180, ctx.measureText(topicLabel).width + 36));
    drawRoundedRectPath(ctx, 56, 150, pillW, 34, 17);
    ctx.fillStyle =
      palette === 'orange'
        ? 'rgba(20, 20, 20, 0.24)'
        : palette === 'arcade'
          ? 'rgba(255, 77, 26, 0.22)'
          : 'rgba(255, 77, 26, 0.13)';
    ctx.fill();
    ctx.strokeStyle =
      palette === 'orange'
        ? 'rgba(255, 253, 249, 0.55)'
        : 'rgba(255, 77, 26, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = palette === 'cream' ? '#B9310A' : '#FFFDF9';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(topicLabel, 74, 167.5);
  }

  const cleanProject = params.projectTitle?.trim();
  if (cleanProject) {
    const hovered = Boolean(params.hoveredClearProject);
    const chipFill =
      palette === 'orange'
        ? hovered
          ? 'rgba(20, 20, 20, 0.42)'
          : 'rgba(20, 20, 20, 0.26)'
        : palette === 'arcade'
          ? hovered
            ? 'rgba(255, 77, 26, 0.34)'
            : 'rgba(255, 77, 26, 0.22)'
          : hovered
            ? 'rgba(255, 77, 26, 0.22)'
            : 'rgba(255, 77, 26, 0.13)';
    const chipStroke =
      palette === 'orange'
        ? hovered
          ? '#FFFDF9'
          : 'rgba(255, 253, 249, 0.55)'
        : hovered
          ? '#FF4D1A'
          : 'rgba(255, 77, 26, 0.55)';
    const chipInk = palette === 'cream' ? '#141414' : '#FFFDF9';
    const closeInk =
      palette === 'cream'
        ? hovered
          ? '#FF4D1A'
          : '#5B564D'
        : hovered
          ? '#FFFFFF'
          : 'rgba(255, 253, 249, 0.8)';

    ctx.save();
    ctx.fillStyle = chipFill;
    ctx.strokeStyle = chipStroke;
    ctx.lineWidth = hovered ? 1.85 : 1.35;
    drawRoundedRectPath(
      ctx,
      CLEAR_PROJECT_RECT.x,
      CLEAR_PROJECT_RECT.y,
      CLEAR_PROJECT_RECT.width,
      CLEAR_PROJECT_RECT.height,
      14,
    );
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = chipInk;
    ctx.font = `700 16px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const label = truncateTextToWidth(
      ctx,
      `RE: ${cleanProject}`,
      CLEAR_PROJECT_RECT.width - 54,
    );
    const chipCenterY = CLEAR_PROJECT_RECT.y + CLEAR_PROJECT_RECT.height / 2;
    ctx.fillText(label, CLEAR_PROJECT_RECT.x + 16, chipCenterY);

    ctx.fillStyle = closeInk;
    ctx.font = `800 20px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      '×',
      CLEAR_PROJECT_RECT.x + CLEAR_PROJECT_RECT.width - 18,
      chipCenterY,
    );
  }

  ctx.fillStyle = colors.divider;
  ctx.fillRect(56, 198, 912, 1.5);
}

function drawArcadeFrame(
  ctx: CanvasRenderingContext2D,
  title: string,
  rightHud: string,
  hint: string,
): { gx: number; gy: number } {
  ctx.fillStyle = '#0F1117';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  drawCrtScanlines(ctx, 0.024);

  ctx.font = `800 22px ${FONT_MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FF4D1A';
  ctx.fillText(title, 58, 70);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFDF9';
  ctx.fillText(rightHud, SCREEN_WIDTH - 58, 70);

  const gx = 56;
  const gy = 112;
  ctx.fillStyle = '#161922';
  ctx.strokeStyle = 'rgba(255, 253, 249, 0.28)';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, gx, gy, ARCADE_W, ARCADE_H, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 253, 249, 0.65)';
  ctx.font = `700 13.5px ${FONT_MONO}`;
  ctx.fillText(hint, SCREEN_WIDTH / 2, 718);

  return { gx, gy };
}

function drawArcadeGameOverBox(
  ctx: CanvasRenderingContext2D,
  gy: number,
  headline: string,
  sub: string,
): void {
  const bx = 56 + 190;
  const by = gy + 186;
  const bw = ARCADE_W - 380;
  ctx.fillStyle = 'rgba(9, 10, 13, 0.8)';
  drawRoundedRectPath(ctx, bx, by, bw, 186, 20);
  ctx.fill();
  ctx.strokeStyle = '#FF4D1A';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FF4D1A';
  ctx.font = `800 40px ${FONT_MONO}`;
  ctx.fillText(headline, SCREEN_WIDTH / 2, by + 68);
  ctx.fillStyle = '#FFFDF9';
  ctx.font = `700 18px ${FONT_MONO}`;
  ctx.fillText(sub, SCREEN_WIDTH / 2, by + 130);
}

function drawArcadeMenuScreen(
  ctx: CanvasRenderingContext2D,
  selectedIdx: number,
): void {
  const { gx, gy } = drawArcadeFrame(
    ctx,
    'KS-04 ARCADE',
    '4 GAMES',
    'WHEEL: CHANGE GAME  ·  TOP BTN: OK / PLAY  ·  BOT BTN: CLOSE',
  );

  const safeIdx = normalizeIndex(selectedIdx, ARCADE_GAMES.length);
  const gap = 24;
  const pad = 28;
  const cardW = (ARCADE_W - pad * 2 - gap) / 2;
  const cardH = (ARCADE_H - pad * 2 - gap) / 2;

  ARCADE_GAMES.forEach((game, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = gx + pad + col * (cardW + gap);
    const y = gy + pad + row * (cardH + gap);
    const isActive = idx === safeIdx;

    ctx.fillStyle = isActive ? 'rgba(255, 77, 26, 0.2)' : 'rgba(255, 253, 249, 0.05)';
    ctx.strokeStyle = isActive ? '#FF4D1A' : 'rgba(255, 253, 249, 0.16)';
    ctx.lineWidth = isActive ? 3.5 : 1.5;
    drawRoundedRectPath(ctx, x, y, cardW, cardH, 16);
    ctx.fill();
    ctx.stroke();

    // Cartridge badge
    drawRoundedRectPath(ctx, x + 22, y + 22, 62, 32, 10);
    ctx.fillStyle = isActive ? '#FF4D1A' : 'rgba(255, 253, 249, 0.14)';
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = `800 16px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.code, x + 53, y + 38.5);

    if (isActive) {
      ctx.fillStyle = '#34D399';
      ctx.textAlign = 'right';
      ctx.font = `800 14px ${FONT_MONO}`;
      ctx.fillText('▶ PLAY', x + cardW - 24, y + 38.5);
    }

    ctx.fillStyle = '#FFFDF9';
    ctx.font = `800 32px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(game.title, x + 24, y + cardH * 0.56);

    ctx.fillStyle = isActive ? '#FFD4C6' : 'rgba(255, 253, 249, 0.58)';
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.fillText(game.subtitle, x + 24, y + cardH * 0.78);
  });
}

function drawMiniSnakeScreen(
  ctx: CanvasRenderingContext2D,
  game: MiniSnakeState,
): void {
  const { gx: gridX, gy: gridY } = drawArcadeFrame(
    ctx,
    'KS-SNAKE',
    `SCORE ${String(game.score).padStart(2, '0')}`,
    'DIAL / TOP: TURN  ·  WHEEL: NEXT GAME  ·  BOT: CLOSE',
  );
  const gridW = ARCADE_W;
  const gridH = ARCADE_H;
  const cellW = gridW / SNAKE_COLS;
  const cellH = gridH / SNAKE_ROWS;

  // Subtle pixel grid dots
  ctx.fillStyle = 'rgba(255, 253, 249, 0.06)';
  for (let x = 1; x < SNAKE_COLS; x++) {
    for (let y = 1; y < SNAKE_ROWS; y++) {
      ctx.fillRect(gridX + x * cellW - 1.5, gridY + y * cellH - 1.5, 3, 3);
    }
  }

  // Glowing food pellet
  const fx = gridX + game.food.x * cellW + cellW / 2;
  const fy = gridY + game.food.y * cellH + cellH / 2;
  ctx.fillStyle = 'rgba(255, 77, 26, 0.28)';
  ctx.beginPath();
  ctx.arc(fx, fy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FF4D1A';
  ctx.beginPath();
  ctx.arc(fx, fy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.arc(fx - 4, fy - 4, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Snake segments
  game.snake.forEach((seg, idx) => {
    const sx = gridX + seg.x * cellW + 4;
    const sy = gridY + seg.y * cellH + 4;
    const sw = cellW - 8;
    const sh = cellH - 8;
    ctx.fillStyle = idx === 0 ? '#FFFDF9' : idx % 2 === 0 ? '#34D399' : '#25B37E';
    drawRoundedRectPath(ctx, sx, sy, sw, sh, idx === 0 ? 12 : 9);
    ctx.fill();
  });

  if (game.gameOver) {
    drawArcadeGameOverBox(ctx, gridY, 'GAME OVER', 'TOP BTN / OK: RETRY');
  }
}

function drawPongScreen(ctx: CanvasRenderingContext2D, game: PongState): void {
  const { gx, gy } = drawArcadeFrame(
    ctx,
    'PONG DUEL',
    `YOU ${game.playerScore}  :  ${game.cpuScore} CPU`,
    'TOP / ↑↓: MOVE  ·  WHEEL: NEXT GAME  ·  BOT: CLOSE',
  );

  // Dashed center net
  ctx.fillStyle = 'rgba(255, 253, 249, 0.22)';
  for (let y = 24; y < ARCADE_H - 24; y += 36) {
    ctx.fillRect(gx + ARCADE_W / 2 - 3, gy + y, 6, 18);
  }

  // Player paddle (warm ivory)
  ctx.fillStyle = '#FFFDF9';
  drawRoundedRectPath(ctx, gx + 36, gy + game.playerY, PONG_PADDLE_W, PONG_PADDLE_H, 8);
  ctx.fill();

  // CPU paddle (vivid orange)
  ctx.fillStyle = '#FF4D1A';
  drawRoundedRectPath(
    ctx,
    gx + ARCADE_W - 36 - PONG_PADDLE_W,
    gy + game.cpuY,
    PONG_PADDLE_W,
    PONG_PADDLE_H,
    8,
  );
  ctx.fill();

  // Ball
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(gx + game.ballX, gy + game.ballY, PONG_BALL_R, 0, Math.PI * 2);
  ctx.fill();

  if (game.gameOver) {
    drawArcadeGameOverBox(
      ctx,
      gy,
      game.winner === 'player' ? 'YOU WIN!' : 'CPU WINS',
      'TOP BTN / OK: REMATCH',
    );
  }
}

function drawBrickScreen(ctx: CanvasRenderingContext2D, game: BrickBreakState): void {
  const { gx, gy } = drawArcadeFrame(
    ctx,
    'BRICK BREAK',
    `SCORE ${String(game.score).padStart(3, '0')}  ·  ${'●'.repeat(Math.max(0, game.lives))}`,
    'DIAL / ←→: MOVE  ·  WHEEL: NEXT GAME  ·  BOT: CLOSE',
  );

  const rowColors = ['#FF4D1A', '#FF825C', '#FAF7F0', '#34D399'];
  for (const b of game.bricks) {
    if (!b.alive) continue;
    ctx.fillStyle = rowColors[b.row % rowColors.length];
    drawRoundedRectPath(ctx, gx + b.x, gy + b.y, b.w, b.h, 7);
    ctx.fill();
  }

  // Paddle
  ctx.fillStyle = '#FFFDF9';
  drawRoundedRectPath(
    ctx,
    gx + game.paddleX,
    gy + ARCADE_H - 46,
    BRICK_PAD_W,
    BRICK_PAD_H,
    9,
  );
  ctx.fill();

  // Ball
  ctx.fillStyle = '#FF4D1A';
  ctx.beginPath();
  ctx.arc(gx + game.ballX, gy + game.ballY, BRICK_BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.arc(gx + game.ballX - 3, gy + game.ballY - 3, 3.5, 0, Math.PI * 2);
  ctx.fill();

  if (game.gameOver) {
    drawArcadeGameOverBox(
      ctx,
      gy,
      game.won ? 'CLEARED!' : 'GAME OVER',
      'TOP BTN / OK: RETRY',
    );
  }
}

function drawFlappyScreen(ctx: CanvasRenderingContext2D, game: FlappyState): void {
  const { gx, gy } = drawArcadeFrame(
    ctx,
    'ORBIT HOP',
    `GATES ${String(game.score).padStart(2, '0')}`,
    'TOP / DIAL / SPACE: HOP  ·  WHEEL: NEXT GAME  ·  BOT: CLOSE',
  );

  // Pillar gates clipped manually to arena bounds
  for (const g of game.gates) {
    const drawX = Math.max(gx + 6, gx + g.x);
    const drawRight = Math.min(gx + ARCADE_W - 6, gx + g.x + FLAPPY_GATE_W);
    const drawW = drawRight - drawX;
    if (drawW <= 2) continue;

    const topH = Math.max(0, g.gapY - FLAPPY_GAP_H / 2 - 6);
    const botY = g.gapY + FLAPPY_GAP_H / 2;
    const botH = Math.max(0, ARCADE_H - botY - 6);

    ctx.fillStyle = '#2B3040';
    ctx.strokeStyle = '#FF4D1A';
    ctx.lineWidth = 2.5;
    if (topH > 6) {
      drawRoundedRectPath(ctx, drawX, gy + 6, drawW, topH, 8);
      ctx.fill();
      ctx.stroke();
    }
    if (botH > 6) {
      drawRoundedRectPath(ctx, drawX, gy + botY, drawW, botH, 8);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Player glowing orb
  const px = gx + FLAPPY_PLAYER_X;
  const py = gy + game.playerY;
  ctx.fillStyle = 'rgba(255, 77, 26, 0.25)';
  ctx.beginPath();
  ctx.arc(px, py, FLAPPY_PLAYER_R + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FF4D1A';
  ctx.beginPath();
  ctx.arc(px, py, FLAPPY_PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.arc(px + 6, py - 5, 5, 0, Math.PI * 2);
  ctx.fill();

  if (game.gameOver) {
    drawArcadeGameOverBox(ctx, gy, 'CRASHED!', 'TOP BTN / OK: RETRY');
  }
}

function drawActionGlyph(
  ctx: CanvasRenderingContext2D,
  actionId: ConsoleActionId,
  cx: number,
  cy: number,
  ink: string,
): void {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (actionId === 'email') {
    // Crisp minimalist envelope
    drawRoundedRectPath(ctx, cx - 14, cy - 10, 28, 20, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 8);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx + 12, cy - 8);
    ctx.stroke();
  } else if (actionId === 'copy') {
    // Layered dual-sheet clipboard icon
    drawRoundedRectPath(ctx, cx - 12, cy - 12, 17, 19, 3);
    ctx.stroke();
    drawRoundedRectPath(ctx, cx - 5, cy - 6, 17, 19, 3);
    ctx.stroke();
  } else if (actionId === 'github') {
    // Crisp code chevrons < / >
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 7);
    ctx.lineTo(cx - 14, cy);
    ctx.lineTo(cx - 7, cy + 7);
    ctx.moveTo(cx + 7, cy - 7);
    ctx.lineTo(cx + 14, cy);
    ctx.lineTo(cx + 7, cy + 7);
    ctx.moveTo(cx + 2, cy - 9);
    ctx.lineTo(cx - 2, cy + 9);
    ctx.stroke();
  } else {
    // Connected professional network glyph
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 7, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 10.5, cy - 1, 5, 12);
    ctx.beginPath();
    ctx.moveTo(cx - 1, cy + 11);
    ctx.lineTo(cx - 1, cy - 1);
    ctx.quadraticCurveTo(cx - 1, cy - 5, cx + 5, cy - 5);
    ctx.quadraticCurveTo(cx + 11, cy - 5, cx + 11, cy + 1);
    ctx.lineTo(cx + 11, cy + 11);
    ctx.stroke();
  }
  ctx.restore();
}

function drawActionRow(
  ctx: CanvasRenderingContext2D,
  row: ScreenRowRect,
  action: ConsoleActionItem,
  _actionIndex: number,
  isSelected: boolean,
  isHovered: boolean,
  copyStatus: ConsoleScreenRenderParams['copyStatus'],
  palette: ConsoleScreenPalette = 'cream',
): void {
  const colors = resolvePaletteColors(palette);
  const isLight = !colors.isDark;

  // Tactile physical keycap shadow lip beneath each OLED tile
  ctx.fillStyle = isSelected
    ? palette === 'orange'
      ? 'rgba(20, 20, 20, 0.24)'
      : 'rgba(255, 77, 26, 0.26)'
    : isLight
      ? 'rgba(20, 20, 20, 0.08)'
      : 'rgba(0, 0, 0, 0.42)';
  drawRoundedRectPath(ctx, row.x, row.y + 6, row.width, row.height, 18);
  ctx.fill();

  // Palette-aware hover fill (fixes dark-mode white-on-white hover contrast bug)
  const hoverFill = colors.isDark ? 'rgba(255, 253, 249, 0.13)' : '#FFFFFF';
  ctx.fillStyle = isSelected
    ? colors.rowSelectedFill
    : isHovered
      ? hoverFill
      : colors.rowFill;
  ctx.strokeStyle = isSelected
    ? colors.rowSelectedStroke
    : isHovered
      ? colors.accent
      : colors.rowStroke;
  ctx.lineWidth = isSelected ? 3 : isHovered ? 2.25 : 1.5;

  drawRoundedRectPath(ctx, row.x, row.y, row.width, row.height, 18);
  ctx.fill();
  ctx.stroke();

  // Subtle 1px top specular bevel rim along the tile's upper edge for 3D keycap feel
  ctx.fillStyle = colors.isDark
    ? 'rgba(255, 253, 249, 0.16)'
    : 'rgba(255, 255, 255, 0.82)';
  ctx.fillRect(row.x + 22, row.y + 2, row.width - 44, 1.5);

  // Left vertical active indicator rail on selected row
  if (isSelected) {
    ctx.fillStyle = palette === 'orange' ? '#141414' : '#FF4D1A';
    drawRoundedRectPath(ctx, row.x + 14, row.y + 32, 6, row.height - 64, 3);
    ctx.fill();
  }

  const centerY = row.y + row.height / 2;
  const accent = palette === 'orange' ? '#FF4D1A' : colors.accent;
  const rowTextInk = palette === 'orange' ? '#141414' : colors.ink;
  const rowSubInk = palette === 'orange' ? '#26140D' : colors.subInk;

  // Sculpted icon badge tile with crisp vector glyph
  const badgeX = row.x + 36;
  const badgeY = centerY - 30;
  const badgeSize = 60;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, 15);
  ctx.fillStyle = isSelected
    ? '#FF4D1A'
    : palette === 'arcade'
      ? 'rgba(255, 253, 249, 0.16)'
      : '#141414';
  ctx.fill();

  // Tiny top bevel gleam on the icon keycap
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.fillRect(badgeX + 12, badgeY + 2, badgeSize - 24, 1.5);

  drawActionGlyph(ctx, action.id, badgeX + badgeSize / 2, centerY, '#FFFDF9');

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = isSelected && palette !== 'orange' ? accent : rowTextInk;
  ctx.font = `800 44px ${FONT_SANS}`;
  ctx.fillText(action.label, row.x + 116, row.y + 66);

  const rightPillReserve = action.id === 'copy' && copyStatus === 'failed' ? 196 : 178;
  const maxSubWidth = Math.max(240, row.width - 116 - rightPillReserve);
  ctx.fillStyle = rowSubInk;
  ctx.font = `700 26px ${FONT_SANS}`;
  ctx.fillText(
    truncateTextToWidth(ctx, action.sublabel, maxSubWidth),
    row.x + 116,
    row.y + 124,
  );

  if (action.id === 'copy') {
    if (copyStatus === 'copied') {
      drawBadgePill(ctx, row.x + row.width - 164, centerY - 24, 134, 48, 'Copied!', {
        fill: colors.isDark ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16, 185, 129, 0.14)',
        stroke: '#10B981',
        text: colors.isDark ? '#34D399' : '#047857',
      });
    } else if (copyStatus === 'failed') {
      drawBadgePill(
        ctx,
        row.x + row.width - 178,
        centerY - 24,
        148,
        48,
        'Copy failed',
        {
          fill: 'rgba(248, 113, 113, 0.18)',
          stroke: '#EF4444',
          text: colors.isDark ? '#FCA5A5' : '#DC2626',
        },
      );
    } else {
      drawBadgePill(ctx, row.x + row.width - 146, centerY - 24, 116, 48, 'COPY', {
        fill: isSelected ? '#FF4D1A' : '#141414',
        stroke: isSelected ? '#FF4D1A' : '#141414',
        text: '#FFFDF9',
      });
    }
    return;
  }

  drawBadgePill(
    ctx,
    row.x + row.width - 146,
    centerY - 24,
    116,
    48,
    isSelected ? 'OPEN ↗' : '↗',
    {
      fill: isSelected || isHovered ? '#FF4D1A' : colors.pillFill,
      stroke: isSelected || isHovered ? '#FF4D1A' : colors.pillStroke,
      text: isSelected || isHovered ? '#FFFDF9' : colors.pillText,
    },
  );
}

function drawActiveState(
  ctx: CanvasRenderingContext2D,
  params: ConsoleScreenRenderParams,
): void {
  const activeArcade: ActiveArcadeState | null =
    params.arcadeGame ??
    (params.snakeGame ? { kind: 'snake', data: params.snakeGame } : null);

  if (activeArcade) {
    if (activeArcade.kind === 'snake') {
      drawMiniSnakeScreen(ctx, activeArcade.data);
    } else if (activeArcade.kind === 'pong') {
      drawPongScreen(ctx, activeArcade.data);
    } else if (activeArcade.kind === 'bricks') {
      drawBrickScreen(ctx, activeArcade.data);
    } else {
      drawFlappyScreen(ctx, activeArcade.data);
    }
    return;
  }

  if (typeof params.arcadeMenuIndex === 'number') {
    drawArcadeMenuScreen(ctx, params.arcadeMenuIndex);
    return;
  }

  const palette = params.screenPalette ?? 'cream';
  const colors = resolvePaletteColors(palette);

  // Warm cotton-cream canvas with subtle studio dot grid matching Hero & About
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  if (palette === 'arcade') {
    drawCrtScanlines(ctx, 0.025);
  } else if (palette === 'cream') {
    ctx.fillStyle = 'rgba(20, 20, 20, 0.045)';
    for (let gx = 48; gx < SCREEN_WIDTH - 24; gx += 32) {
      for (let gy = 56; gy < SCREEN_HEIGHT - 24; gy += 32) {
        ctx.fillRect(gx, gy, 2, 2);
      }
    }
  }

  drawActiveHeader(ctx, params);

  const selectedIndex = normalizeIndex(params.selectedIndex, CONSOLE_ACTIONS.length);
  const { page, totalPages, items } = getVisibleConsoleActions(selectedIndex);

  drawBadgePill(
    ctx,
    PAGE_TOGGLE_RECT.x,
    PAGE_TOGGLE_RECT.y,
    PAGE_TOGGLE_RECT.width,
    PAGE_TOGGLE_RECT.height,
    `${page + 1} / ${totalPages}  ${page === 0 ? '▾' : '▴'}`,
    {
      fill: colors.pillFill,
      stroke: colors.pillStroke,
      text: colors.pillText,
    },
  );

  items.forEach(({ action, index }, slot) => {
    const row = SCREEN_ROW_RECTS[slot];
    if (!row) return;
    drawActionRow(
      ctx,
      row,
      action,
      index,
      selectedIndex === index,
      params.hoveredActionId === action.id,
      params.copyStatus,
      palette,
    );
  });

  if (params.osdToast) {
    ctx.font = `800 18px ${FONT_MONO}`;
    const toastW = Math.min(720, Math.max(240, ctx.measureText(params.osdToast).width + 52));
    const tx = (SCREEN_WIDTH - toastW) / 2;
    drawRoundedRectPath(ctx, tx, 702, toastW, 44, 22);
    ctx.fillStyle = palette === 'orange' ? '#141414' : '#FF4D1A';
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(params.osdToast, SCREEN_WIDTH / 2, 725);
    return;
  }

  // Bottom OS bar with live availability + crisp clickable arcade shortcut pill
  ctx.fillStyle = colors.divider;
  ctx.fillRect(56, 694, 912, 1.5);

  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : '#10B981';
  ctx.beginPath();
  ctx.arc(64, 726, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : colors.subInk;
  ctx.font = `800 15px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('AVAILABLE FOR BUILDS', 80, 726.5);

  // Tactile pill affordance for the clickable bottom-right arcade launcher (sx >= 560 && sy >= 680)
  const arcadePillW = 286;
  const arcadePillX = 968 - arcadePillW;
  const arcadePillY = 708;
  drawRoundedRectPath(ctx, arcadePillX, arcadePillY, arcadePillW, 36, 18);
  ctx.fillStyle =
    palette === 'orange'
      ? 'rgba(20, 20, 20, 0.24)'
      : palette === 'arcade'
        ? 'rgba(255, 77, 26, 0.2)'
        : 'rgba(255, 77, 26, 0.12)';
  ctx.fill();
  ctx.strokeStyle =
    palette === 'orange'
      ? 'rgba(255, 253, 249, 0.45)'
      : 'rgba(255, 77, 26, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = palette === 'orange' ? '#FFFDF9' : '#FF4D1A';
  ctx.font = `800 14px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('SIDE WHEEL → 4 GAMES', arcadePillX + arcadePillW / 2, 726.5);
}

/**
 * Renders the console's OLED canvas frame for `standby`, `booting`, or `active` state.
 */
export function renderConsoleScreen(
  ctx: CanvasRenderingContext2D,
  params: ConsoleScreenRenderParams,
): void {
  ctx.save();
  try {
    const scale =
      ctx.canvas && typeof ctx.canvas.width === 'number' && ctx.canvas.width > SCREEN_WIDTH
        ? ctx.canvas.width / SCREEN_WIDTH
        : 1;
    if (scale !== 1 && typeof ctx.scale === 'function') {
      ctx.scale(scale, scale);
    }

    drawOledBackground(ctx, params.theme);

    if (params.powerState === 'standby') {
      drawStandbyState(ctx, params.pulsePhase);
    } else if (params.powerState === 'booting') {
      drawBootingState(ctx, params.bootProgress, params.theme);
    } else {
      drawActiveState(ctx, params);
    }
  } finally {
    ctx.restore();
  }
}
