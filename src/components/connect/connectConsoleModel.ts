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
const ROW_START_Y = 230;
const ROW_WIDTH = 912;
const ROW_HEIGHT = 102;
const ROW_GAP = 18;

export const SCREEN_ROW_RECTS: readonly ScreenRowRect[] = CONSOLE_ACTIONS.map(
  (action, index) => ({
    actionId: action.id,
    index,
    x: ROW_START_X,
    y: ROW_START_Y + index * (ROW_HEIGHT + ROW_GAP),
    width: ROW_WIDTH,
    height: ROW_HEIGHT,
  }),
);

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
  | null;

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
  return ((index % length) + length) % length;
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

    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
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
): ScreenHitResult {
  if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 1 || v < 0 || v > 1) {
    return null;
  }

  const x = u * SCREEN_WIDTH;
  const y = (1 - v) * SCREEN_HEIGHT;

  if (hasProjectHint && isPointInRect(x, y, CLEAR_PROJECT_RECT)) {
    return { type: 'clear-project' };
  }

  for (const row of SCREEN_ROW_RECTS) {
    if (isPointInRect(x, y, row)) {
      return { type: 'row', actionId: row.actionId, index: row.index };
    }
  }

  return null;
}

function drawOledBackground(
  ctx: CanvasRenderingContext2D,
  theme: 'light' | 'dark',
): void {
  ctx.fillStyle = '#0A0E14';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  const glow = ctx.createRadialGradient(
    SCREEN_WIDTH * 0.5,
    SCREEN_HEIGHT * 0.24,
    24,
    SCREEN_WIDTH * 0.5,
    SCREEN_HEIGHT * 0.45,
    SCREEN_WIDTH * 0.65,
  );
  glow.addColorStop(
    0,
    theme === 'light' ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.09)',
  );
  glow.addColorStop(1, 'rgba(10, 14, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.038)';
  for (let x = 32; x < SCREEN_WIDTH; x += 32) {
    ctx.fillRect(x, 0, 1, SCREEN_HEIGHT);
  }
  for (let y = 32; y < SCREEN_HEIGHT; y += 32) {
    ctx.fillRect(0, y, SCREEN_WIDTH, 1);
  }

  ctx.fillStyle = 'rgba(148, 163, 184, 0.1)';
  for (let x = 64; x < SCREEN_WIDTH; x += 64) {
    for (let y = 64; y < SCREEN_HEIGHT; y += 64) {
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, 16, 16, SCREEN_WIDTH - 32, SCREEN_HEIGHT - 32, 22);
  ctx.stroke();
}

function drawStandbyState(
  ctx: CanvasRenderingContext2D,
  pulsePhase: number | undefined,
): void {
  const phase = clamp01(pulsePhase ?? 0.5);
  const pulse = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
  const cx = SCREEN_WIDTH / 2;
  const cy = SCREEN_HEIGHT / 2 - 18;

  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 86);
  aura.addColorStop(0, `rgba(52, 211, 153, ${(0.28 * pulse).toFixed(3)})`);
  aura.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(52, 211, 153, ${(0.18 + 0.24 * pulse).toFixed(3)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 26 + pulse * 8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = '#34D399';
  ctx.shadowBlur = 16 * pulse;
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5 + pulse * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 14px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POWER ON', cx, cy + 62);
}

function drawBootingState(
  ctx: CanvasRenderingContext2D,
  bootProgress: number,
): void {
  const progress = clamp01(bootProgress);
  const cx = SCREEN_WIDTH / 2;
  const cy = SCREEN_HEIGHT / 2;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.016)';
  for (let y = 24; y < SCREEN_HEIGHT - 24; y += 6) {
    ctx.fillRect(24, y, SCREEN_WIDTH - 48, 1);
  }

  const scanY = 56 + progress * (SCREEN_HEIGHT - 112);
  ctx.fillStyle = 'rgba(96, 165, 250, 0.2)';
  ctx.fillRect(24, scanY, SCREEN_WIDTH - 48, 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#60A5FA';
  ctx.font = `700 15px ${FONT_MONO}`;
  ctx.fillText('CONNECT OS', cx, cy - 68);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `800 54px ${FONT_SANS}`;
  ctx.fillText('Stay tuned', cx, cy - 12);

  const barWidth = 440;
  const barHeight = 10;
  const barX = cx - barWidth / 2;
  const barY = cy + 44;

  ctx.fillStyle = '#111827';
  drawRoundedRectPath(ctx, barX, barY, barWidth, barHeight, 5);
  ctx.fill();

  ctx.strokeStyle = 'rgba(96, 165, 250, 0.34)';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (progress > 0) {
    const fillWidth = Math.max(10, barWidth * progress);
    const barGrad = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
    barGrad.addColorStop(0, '#2563EB');
    barGrad.addColorStop(0.65, '#60A5FA');
    barGrad.addColorStop(1, '#34D399');

    ctx.save();
    ctx.shadowColor = '#60A5FA';
    ctx.shadowBlur = 14;
    ctx.fillStyle = barGrad;
    drawRoundedRectPath(ctx, barX, barY, fillWidth, barHeight, 5);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(barX + 2, barY + 1, Math.max(0, fillWidth - 4), 2);
  }

  ctx.fillStyle = '#64748B';
  ctx.font = `600 13px ${FONT_MONO}`;
  ctx.fillText(`BOOTING INTERFACE · ${Math.round(progress * 100)}%`, cx, cy + 84);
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
  ctx.lineWidth = 1.25;
  drawRoundedRectPath(ctx, x, y, width, height, height / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colors.text;
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + height / 2 + 0.5);
}

function drawActiveHeader(
  ctx: CanvasRenderingContext2D,
  params: ConsoleScreenRenderParams,
): void {
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(62, 65, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#60A5FA';
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('04 / CONNECT CONSOLE', 76, 65);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `800 42px ${FONT_SANS}`;
  ctx.fillText('GET IN TOUCH', 56, 114);

  const cleanProject = params.projectTitle?.trim();
  if (cleanProject) {
    const hovered = Boolean(params.hoveredClearProject);
    ctx.save();
    if (hovered) {
      ctx.shadowColor = 'rgba(96, 165, 250, 0.36)';
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = hovered ? 'rgba(59, 130, 246, 0.22)' : 'rgba(21, 34, 54, 0.9)';
    ctx.strokeStyle = hovered ? '#60A5FA' : 'rgba(96, 165, 250, 0.48)';
    ctx.lineWidth = hovered ? 1.75 : 1.25;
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

    ctx.fillStyle = '#E2E8F0';
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const label = truncateTextToWidth(
      ctx,
      `RE: ${cleanProject}`,
      CLEAR_PROJECT_RECT.width - 54,
    );
    const chipCenterY = CLEAR_PROJECT_RECT.y + CLEAR_PROJECT_RECT.height / 2;
    ctx.fillText(label, CLEAR_PROJECT_RECT.x + 16, chipCenterY);

    ctx.fillStyle = hovered ? '#FFFFFF' : '#93C5FD';
    ctx.font = `700 18px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      '×',
      CLEAR_PROJECT_RECT.x + CLEAR_PROJECT_RECT.width - 18,
      chipCenterY,
    );
  }

  ctx.fillStyle = '#64748B';
  ctx.font = `700 12px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOPIC', 56, 170);

  ctx.font = `600 15px ${FONT_SANS}`;
  const topicTextWidth = ctx.measureText(params.activeTopic).width;
  const pillX = 112;
  const pillY = 152;
  const pillWidth = Math.min(460, Math.max(118, topicTextWidth + 48));
  const pillHeight = 36;

  ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
  ctx.lineWidth = 1.25;
  drawRoundedRectPath(ctx, pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#60A5FA';
  ctx.beginPath();
  ctx.arc(pillX + 16, pillY + pillHeight / 2, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(
    truncateTextToWidth(ctx, params.activeTopic, pillWidth - 38),
    pillX + 28,
    pillY + pillHeight / 2 + 0.5,
  );

  ctx.fillStyle = '#64748B';
  ctx.font = `600 12px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('D-PAD TOPIC  ·  ▲▼ SELECT  ·  ENTER OPEN', 968, 170);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.fillRect(56, 208, 912, 1);
}

function drawActionRow(
  ctx: CanvasRenderingContext2D,
  row: ScreenRowRect,
  action: ConsoleActionItem,
  isSelected: boolean,
  isHovered: boolean,
  copyStatus: ConsoleScreenRenderParams['copyStatus'],
): void {
  ctx.save();
  if (isHovered || isSelected) {
    ctx.shadowColor = isHovered
      ? 'rgba(96, 165, 250, 0.36)'
      : 'rgba(59, 130, 246, 0.24)';
    ctx.shadowBlur = isHovered ? 18 : 10;
  }

  if (isSelected && isHovered) {
    ctx.fillStyle = 'rgba(59, 130, 246, 0.24)';
  } else if (isSelected) {
    ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
  } else if (isHovered) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  } else {
    ctx.fillStyle = 'rgba(17, 24, 39, 0.78)';
  }

  ctx.strokeStyle = isSelected
    ? '#60A5FA'
    : isHovered
      ? 'rgba(96, 165, 250, 0.72)'
      : 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = isSelected || isHovered ? 2 : 1.25;

  drawRoundedRectPath(ctx, row.x, row.y, row.width, row.height, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const centerY = row.y + row.height / 2;

  ctx.textBaseline = 'middle';
  if (isSelected) {
    ctx.fillStyle = '#60A5FA';
    ctx.font = `700 24px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('▸', row.x + 30, centerY);
  } else {
    ctx.fillStyle = '#475569';
    ctx.font = `600 13px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(`0${row.index + 1}`, row.x + 30, centerY);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = isSelected ? '#FFFFFF' : '#F8FAFC';
  ctx.font = `700 23px ${FONT_SANS}`;
  ctx.fillText(action.label, row.x + 62, row.y + 37);

  ctx.fillStyle = isSelected ? '#CBD5E1' : '#94A3B8';
  ctx.font = `500 15px ${FONT_SANS}`;
  ctx.fillText(action.sublabel, row.x + 62, row.y + 69);

  if (action.id === 'copy') {
    if (copyStatus === 'copied') {
      drawBadgePill(ctx, row.x + row.width - 144, centerY - 17, 120, 34, 'Copied!', {
        fill: 'rgba(16, 185, 129, 0.2)',
        stroke: '#34D399',
        text: '#34D399',
      });
    } else if (copyStatus === 'failed') {
      drawBadgePill(
        ctx,
        row.x + row.width - 160,
        centerY - 17,
        136,
        34,
        'Copy failed',
        {
          fill: 'rgba(248, 113, 113, 0.16)',
          stroke: '#F87171',
          text: '#FCA5A5',
        },
      );
    } else {
      drawBadgePill(ctx, row.x + row.width - 122, centerY - 17, 98, 34, 'COPY', {
        fill: 'rgba(30, 41, 59, 0.84)',
        stroke: 'rgba(148, 163, 184, 0.28)',
        text: '#CBD5E1',
      });
    }
    return;
  }

  drawBadgePill(ctx, row.x + row.width - 130, centerY - 17, 106, 34, 'OPEN ↗', {
    fill:
      isSelected || isHovered
        ? 'rgba(59, 130, 246, 0.24)'
        : 'rgba(30, 41, 59, 0.84)',
    stroke:
      isSelected || isHovered
        ? 'rgba(96, 165, 250, 0.7)'
        : 'rgba(148, 163, 184, 0.28)',
    text: isSelected || isHovered ? '#93C5FD' : '#CBD5E1',
  });
}

function drawActiveState(
  ctx: CanvasRenderingContext2D,
  params: ConsoleScreenRenderParams,
): void {
  drawActiveHeader(ctx, params);

  const selectedIndex = normalizeIndex(params.selectedIndex, CONSOLE_ACTIONS.length);
  for (const row of SCREEN_ROW_RECTS) {
    const action = CONSOLE_ACTIONS[row.index];
    drawActionRow(
      ctx,
      row,
      action,
      selectedIndex === row.index,
      params.hoveredActionId === action.id,
      params.copyStatus,
    );
  }

  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(62, 728, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 12px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('AVAILABLE FOR BUILDS', 74, 728);

  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'right';
  ctx.fillText('HYDERABAD · INDIA', 968, 728);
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
    drawOledBackground(ctx, params.theme);

    if (params.powerState === 'standby') {
      drawStandbyState(ctx, params.pulsePhase);
    } else if (params.powerState === 'booting') {
      drawBootingState(ctx, params.bootProgress);
    } else {
      drawActiveState(ctx, params);
    }
  } finally {
    ctx.restore();
  }
}
