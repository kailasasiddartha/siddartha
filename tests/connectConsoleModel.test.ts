import { describe, expect, it } from 'bun:test';
import {
  buildConnectMailDraft,
  cycleConnectTopic,
  hitTestScreenUv,
  moveConsoleSelection,
  renderConsoleScreen,
} from '../src/components/connect/connectConsoleModel';

interface RecordedDrawState {
  texts: string[];
  fillStyles: string[];
}

function createMockCanvasContext(): {
  ctx: CanvasRenderingContext2D;
  recorded: RecordedDrawState;
} {
  const recorded: RecordedDrawState = {
    texts: [],
    fillStyles: [],
  };

  let currentFillStyle = '#000000';
  const noopGradient = { addColorStop: () => {} };

  const ctx = {
    get fillStyle() {
      return currentFillStyle;
    },
    set fillStyle(value: string | CanvasGradient | CanvasPattern) {
      if (typeof value === 'string') {
        currentFillStyle = value;
        recorded.fillStyles.push(value);
      }
    },
    strokeStyle: '#000000',
    lineWidth: 1,
    font: '16px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    shadowColor: 'transparent',
    shadowBlur: 0,
    globalAlpha: 1,
    save: () => {},
    restore: () => {},
    clearRect: () => {},
    fillRect: () => {},
    strokeRect: () => {},
    beginPath: () => {},
    closePath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    arc: () => {},
    fill: () => {},
    stroke: () => {},
    createLinearGradient: () => noopGradient,
    createRadialGradient: () => noopGradient,
    fillText: (text: string) => {
      recorded.texts.push(text);
    },
    measureText: (text: string) => ({ width: text.length * 9 }),
  };

  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    recorded,
  };
}

describe('cycleConnectTopic', () => {
  it('wraps forward and backward cleanly across General and collaboration areas', () => {
    expect(cycleConnectTopic('General', 1)).toBe('Hackathon Teams');
    expect(cycleConnectTopic('Systems & Security', 1)).toBe('General');
    expect(cycleConnectTopic('General', -1)).toBe('Systems & Security');
  });
});

describe('moveConsoleSelection', () => {
  it('wraps selection across the 4 contact actions', () => {
    expect(moveConsoleSelection(0, -1)).toBe(3);
    expect(moveConsoleSelection(3, 1)).toBe(0);
    expect(moveConsoleSelection(1, 1)).toBe(2);
  });
});

describe('buildConnectMailDraft', () => {
  it('handles General, topic-only, project-without-area, and project+topic drafts', () => {
    const general = buildConnectMailDraft('a@b.com', 'General');
    expect(general.mailSubject).toBe('Let’s Collaborate');
    expect(general.mailBody).toBe('');
    expect(general.mailtoHref).toContain('mailto:a@b.com?subject=');
    expect(general.mailtoHref).not.toContain('&body=');

    const topicOnly = buildConnectMailDraft('a@b.com', 'AI & Agentic Prototypes');
    expect(topicOnly.mailSubject).toBe('Collaborating on AI & Agentic Prototypes');
    expect(topicOnly.mailBody).toContain('AI & Agentic Prototypes');
    expect(topicOnly.mailtoHref).toContain('&body=');

    const projectOnly = buildConnectMailDraft('a@b.com', 'General', 'Aavarata');
    expect(projectOnly.mailSubject).toBe('Discussing Aavarata');
    expect(projectOnly.mailBody).toContain('Aavarata');
    expect(projectOnly.mailtoHref).toContain('&body=');

    const both = buildConnectMailDraft('a@b.com', 'Systems & Security', 'Kavacha');
    expect(both.mailSubject).toBe('Discussing Kavacha (Systems & Security)');
    expect(both.mailBody).toContain('Kavacha');
    expect(both.mailBody).toContain('Systems & Security');
  });
});

describe('hitTestScreenUv', () => {
  it('maps Three.js bottom-up V coordinates to top-down canvas rows and clear badge', () => {
    // Upper slot (y: 252..438 -> v ~ 0.43..0.67); lower slot (y: 466..652 -> v ~ 0.15..0.39)
    expect(hitTestScreenUv(0.5, 0.55, false, 0)).toEqual({
      type: 'row',
      actionId: 'email',
      index: 0,
    });
    expect(hitTestScreenUv(0.5, 0.28, false, 0)).toEqual({
      type: 'row',
      actionId: 'copy',
      index: 1,
    });

    // Page 2 (selectedIndex = 2 or 3) shows GitHub and LinkedIn
    expect(hitTestScreenUv(0.5, 0.55, false, 2)).toEqual({
      type: 'row',
      actionId: 'github',
      index: 2,
    });
    expect(hitTestScreenUv(0.5, 0.28, false, 2)).toEqual({
      type: 'row',
      actionId: 'linkedin',
      index: 3,
    });

    expect(hitTestScreenUv(0.86, 0.78, false, 0)).toEqual({ type: 'toggle-page' });
    expect(hitTestScreenUv(0.86, 0.88, false, 0)).toBeNull();
    expect(hitTestScreenUv(0.86, 0.88, true, 0)).toEqual({ type: 'clear-project' });

    expect(hitTestScreenUv(0.02, 0.55, false, 0)).toBeNull();
    expect(hitTestScreenUv(1.2, 0.5, true, 0)).toBeNull();
  });
});

describe('renderConsoleScreen', () => {
  it('renders standby, booting, and active OLED states with project chip and copy badge', () => {
    const standby = createMockCanvasContext();
    renderConsoleScreen(standby.ctx, {
      powerState: 'standby',
      bootProgress: 0,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'dark',
      pulsePhase: 0.5,
    });
    expect(standby.recorded.fillStyles).toContain('#1D1E22');

    const booting = createMockCanvasContext();
    renderConsoleScreen(booting.ctx, {
      powerState: 'booting',
      bootProgress: 0.65,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
    });
    const bootOutput = booting.recorded.texts.join(' ');
    expect(bootOutput).toContain('Stay tuned');

    const active = createMockCanvasContext();
    renderConsoleScreen(active.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 1,
      activeTopic: 'AI & Agentic Prototypes',
      projectTitle: 'Very Long Interactive Systems Project Name',
      copyStatus: 'copied',
      theme: 'dark',
      hoveredActionId: 'copy',
      hoveredClearProject: true,
    });
    const activeOutput = active.recorded.texts.join(' ');
    expect(activeOutput).toContain('Get in touch');
    expect(activeOutput).toContain('AI & Agentic Prototypes');
    expect(activeOutput).toContain('Copied!');
    expect(activeOutput).toContain('RE: ');
    expect(activeOutput).toContain('…');

    const failedCopy = createMockCanvasContext();
    renderConsoleScreen(failedCopy.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 0,
      activeTopic: 'General',
      projectTitle: '   ',
      copyStatus: 'failed',
      theme: 'light',
    });
    const failedOutput = failedCopy.recorded.texts.join(' ');
    expect(failedOutput).toContain('Copy failed');
    expect(failedOutput).not.toContain('RE:');
  });
});
