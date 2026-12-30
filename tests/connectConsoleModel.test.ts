import { describe, expect, it } from 'bun:test';
import {
  buildConnectMailDraft,
  createInitialSnakeState,
  cycleConnectTopic,
  hitTestScreenUv,
  moveConsoleSelection,
  renderConsolePowerOff,
  renderConsoleScreen,
  stepMiniSnake,
  turnSnakeDir,
} from '../src/components/connect/connectConsoleModel';
import { createArcadeGame } from '../src/components/connect/connectArcadeGames';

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
    expect(standby.recorded.fillStyles).toContain('#FFFDF9');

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
    expect(bootOutput).toContain('LOADING...');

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

  it('renders every game-boot stage and CRT power-off collapse cleanly', () => {
    const beam = createMockCanvasContext();
    renderConsoleScreen(beam.ctx, {
      powerState: 'booting',
      bootProgress: 0.08,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
    });
    expect(beam.recorded.fillStyles).toContain('#FF4D1A');

    const emblem = createMockCanvasContext();
    renderConsoleScreen(emblem.ctx, {
      powerState: 'booting',
      bootProgress: 0.36,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
    });
    const emblemText = emblem.recorded.texts.join(' ');
    expect(emblemText).toContain('K');
    expect(emblemText).toContain('S');
    expect(emblemText).toContain('KS-04');
    expect(emblemText).toContain('POCKET CONSOLE');

    const ready = createMockCanvasContext();
    renderConsoleScreen(ready.ctx, {
      powerState: 'booting',
      bootProgress: 0.88,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
    });
    const readyText = ready.recorded.texts.join(' ');
    expect(readyText).toContain('READY');
    expect(readyText).toContain('100%');

    const wipe = createMockCanvasContext();
    renderConsoleScreen(wipe.ctx, {
      powerState: 'booting',
      bootProgress: 0.96,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
    });
    expect(wipe.recorded.fillStyles).toContain('#FFFDF9');

    const collapseMid = createMockCanvasContext();
    renderConsolePowerOff(collapseMid.ctx, 0.35);
    expect(collapseMid.recorded.fillStyles).toContain('#090A0D');
    expect(collapseMid.recorded.fillStyles).toContain('#FF4D1A');

    const collapseEnd = createMockCanvasContext();
    renderConsolePowerOff(collapseEnd.ctx, 0.9);
    expect(collapseEnd.recorded.fillStyles).toContain('#FFFDF9');
  });

  it('supports topic pill, OLED themes, OSD toast, and playable mini-snake state', () => {
    const arcade = createMockCanvasContext();
    renderConsoleScreen(arcade.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 0,
      activeTopic: 'Hackathon Teams',
      copyStatus: 'idle',
      theme: 'light',
      screenPalette: 'arcade',
      showTopicPill: true,
      osdToast: 'THEME: ARCADE',
    });
    expect(arcade.recorded.fillStyles).toContain('#111218');
    expect(arcade.recorded.texts.join(' ')).toContain('TOPIC · HACKATHON TEAMS');
    expect(arcade.recorded.texts.join(' ')).toContain('THEME: ARCADE');

    const orange = createMockCanvasContext();
    renderConsoleScreen(orange.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
      screenPalette: 'orange',
    });
    expect(orange.recorded.fillStyles).toContain('#FF4D1A');

    let snake = createInitialSnakeState();
    expect(snake.score).toBe(0);
    expect(turnSnakeDir('right', 'cw')).toBe('down');
    expect(turnSnakeDir('up', 'ccw')).toBe('left');
    snake = stepMiniSnake(snake);
    expect(snake.snake[0].x).toBe(7);

    const snakeScreen = createMockCanvasContext();
    renderConsoleScreen(snakeScreen.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
      snakeGame: snake,
    });
    expect(snakeScreen.recorded.texts.join(' ')).toContain('KS-SNAKE');

    const menuScreen = createMockCanvasContext();
    renderConsoleScreen(menuScreen.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
      arcadeMenuIndex: 1,
    });
    const menuText = menuScreen.recorded.texts.join(' ');
    expect(menuText).toContain('KS-04 ARCADE');
    expect(menuText).toContain('PONG DUEL');
    expect(menuText).toContain('BRICK BREAK');
    expect(menuText).toContain('ORBIT HOP');

    for (const id of ['pong', 'bricks', 'flappy'] as const) {
      const gameScreen = createMockCanvasContext();
      renderConsoleScreen(gameScreen.ctx, {
        powerState: 'active',
        bootProgress: 1,
        selectedIndex: 0,
        activeTopic: 'General',
        copyStatus: 'idle',
        theme: 'light',
        arcadeGame: createArcadeGame(id),
      });
      expect(gameScreen.recorded.texts.length).toBeGreaterThan(0);
    }
  });

  it('preserves dark-mode arcade hover contrast and keeps standby screen completely unpowered', () => {
    const arcadeHover = createMockCanvasContext();
    renderConsoleScreen(arcadeHover.ctx, {
      powerState: 'active',
      bootProgress: 1,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'dark',
      screenPalette: 'arcade',
      hoveredActionId: 'copy',
    });
    expect(arcadeHover.recorded.fillStyles).not.toContain('#FFFFFF');
    expect(arcadeHover.recorded.fillStyles).toContain('rgba(255, 253, 249, 0.13)');

    // Unplugged standby screen must render zero text so it looks genuinely powered off
    const standby = createMockCanvasContext();
    renderConsoleScreen(standby.ctx, {
      powerState: 'standby',
      bootProgress: 0,
      selectedIndex: 0,
      activeTopic: 'General',
      copyStatus: 'idle',
      theme: 'light',
      pulsePhase: 0.25,
    });
    expect(standby.recorded.texts).toHaveLength(0);
  });
});
