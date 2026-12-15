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
  ctx.fillStyle = '#1D1E22';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
}

function drawStandbyState(
  ctx: CanvasRenderingContext2D,
  pulsePhase: number | undefined,
): void {
  const phase = clamp01(pulsePhase ?? 0.5);
  const pulse = 0.4 + 0.6 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
  const cx = SCREEN_WIDTH / 2;
  const cy = SCREEN_HEIGHT / 2;

  ctx.save();
  ctx.fillStyle = `rgba(255, 248, 242, ${(0.12 + 0.16 * pulse).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBootingState(
  ctx: CanvasRenderingContext2D,
  bootProgress: number,
): void {
  const progress = clamp01(bootProgress);
  const cx = SCREEN_WIDTH / 2;
  const cy = SCREEN_HEIGHT / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#FFF8F2';
  ctx.font = `700 60px 'Caveat', ${FONT_SANS}`;
  ctx.fillText('Stay tuned', cx, cy - 18);

  const barWidth = 300;
  const barHeight = 6;
  const barX = cx - barWidth / 2;
  const barY = cy + 44;

  ctx.fillStyle = 'rgba(255, 248, 242, 0.14)';
  drawRoundedRectPath(ctx, barX, barY, barWidth, barHeight, 3);
  ctx.fill();

  if (progress > 0) {
    const fillWidth = Math.max(8, barWidth * progress);
    ctx.fillStyle = '#FF6B2B';
    drawRoundedRectPath(ctx, barX, barY, fillWidth, barHeight, 3);
    ctx.fill();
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
  ctx.fillStyle = '#FFF8F2';
  ctx.font = `700 50px 'Caveat', ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Get in touch', 56, 98);

  const cleanProject = params.projectTitle?.trim();
  if (cleanProject) {
    const hovered = Boolean(params.hoveredClearProject);
    ctx.save();
    ctx.fillStyle = hovered ? 'rgba(255, 107, 43, 0.28)' : 'rgba(255, 107, 43, 0.16)';
    ctx.strokeStyle = hovered ? '#FF8A54' : 'rgba(255, 107, 43, 0.55)';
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

    ctx.fillStyle = '#FFF8F2';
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

    ctx.fillStyle = hovered ? '#FFFFFF' : '#FFB08A';
    ctx.font = `700 18px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      '×',
      CLEAR_PROJECT_RECT.x + CLEAR_PROJECT_RECT.width - 18,
      chipCenterY,
    );
  }

  ctx.font = `600 15px ${FONT_SANS}`;
  const topicTextWidth = ctx.measureText(params.activeTopic).width;
  const pillX = 56;
  const pillY = 146;
  const pillWidth = Math.min(460, Math.max(128, topicTextWidth + 52));
  const pillHeight = 36;

  ctx.fillStyle = 'rgba(255, 107, 43, 0.14)';
  ctx.strokeStyle = 'rgba(255, 107, 43, 0.42)';
  ctx.lineWidth = 1.25;
  drawRoundedRectPath(ctx, pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FF6B2B';
  ctx.beginPath();
  ctx.arc(pillX + 18, pillY + pillHeight / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF8F2';
  ctx.textAlign = 'left';
  ctx.fillText(
    truncateTextToWidth(ctx, params.activeTopic, pillWidth - 40),
    pillX + 32,
    pillY + pillHeight / 2 + 0.5,
  );

  ctx.fillStyle = 'rgba(255, 248, 242, 0.1)';
  ctx.fillRect(56, 204, 912, 1);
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
    ctx.shadowColor = 'rgba(255, 107, 43, 0.25)';
    ctx.shadowBlur = isHovered ? 16 : 10;
  }

  if (isSelected && isHovered) {
    ctx.fillStyle = 'rgba(255, 107, 43, 0.24)';
  } else if (isSelected) {
    ctx.fillStyle = 'rgba(255, 107, 43, 0.16)';
  } else if (isHovered) {
    ctx.fillStyle = 'rgba(255, 248, 242, 0.09)';
  } else {
    ctx.fillStyle = 'rgba(255, 248, 242, 0.045)';
  }

  ctx.strokeStyle = isSelected
    ? '#FF6B2B'
    : isHovered
      ? 'rgba(255, 138, 84, 0.6)'
      : 'rgba(255, 248, 242, 0.12)';
  ctx.lineWidth = isSelected || isHovered ? 2 : 1.25;

  drawRoundedRectPath(ctx, row.x, row.y, row.width, row.height, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const centerY = row.y + row.height / 2;

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  if (isSelected) {
    ctx.fillStyle = '#FF6B2B';
    ctx.font = `700 28px ${FONT_SANS}`;
    ctx.fillText('▸', row.x + 28, centerY);
  }

  ctx.fillStyle = '#FFF8F2';
  ctx.font = `700 32px ${FONT_SANS}`;
  ctx.fillText(action.label, row.x + 68, row.y + 66);

  ctx.fillStyle = isSelected ? '#E5DDD5' : '#A1A1AA';
  ctx.font = `500 20px ${FONT_SANS}`;
  ctx.fillText(action.sublabel, row.x + 68, row.y + 116);

  if (action.id === 'copy') {
    if (copyStatus === 'copied') {
      drawBadgePill(ctx, row.x + row.width - 156, centerY - 21, 128, 42, 'Copied!', {
        fill: 'rgba(52, 211, 153, 0.2)',
        stroke: '#34D399',
        text: '#34D399',
      });
    } else if (copyStatus === 'failed') {
      drawBadgePill(
        ctx,
        row.x + row.width - 170,
        centerY - 21,
        142,
        42,
        'Copy failed',
        {
          fill: 'rgba(248, 113, 113, 0.16)',
          stroke: '#F87171',
          text: '#FCA5A5',
        },
      );
    } else {
      drawBadgePill(ctx, row.x + row.width - 134, centerY - 21, 106, 42, 'COPY', {
        fill: 'rgba(255, 248, 242, 0.08)',
        stroke: 'rgba(255, 248, 242, 0.22)',
        text: '#FFF8F2',
      });
    }
    return;
  }

  drawBadgePill(ctx, row.x + row.width - 130, centerY - 21, 102, 42, '↗', {
    fill:
      isSelected || isHovered
        ? 'rgba(255, 107, 43, 0.24)'
        : 'rgba(255, 248, 242, 0.08)',
    stroke:
      isSelected || isHovered
        ? 'rgba(255, 107, 43, 0.7)'
        : 'rgba(255, 248, 242, 0.22)',
    text: '#FFF8F2',
  });
}

function drawActiveState(
  ctx: CanvasRenderingContext2D,
  params: ConsoleScreenRenderParams,
): void {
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
      fill: 'rgba(255, 248, 242, 0.07)',
      stroke: 'rgba(255, 248, 242, 0.22)',
      text: '#E5DDD5',
    },
  );

  items.forEach(({ action, index }, slot) => {
    const row = SCREEN_ROW_RECTS[slot];
    if (!row) return;
    drawActionRow(
      ctx,
      row,
      action,
      selectedIndex === index,
      params.hoveredActionId === action.id,
      params.copyStatus,
    );
  });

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
      drawBootingState(ctx, params.bootProgress);
    } else {
      drawActiveState(ctx, params);
    }
  } finally {
    ctx.restore();
  }
}
