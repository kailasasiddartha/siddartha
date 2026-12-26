/**
 * Pure, zero-DOM retro mini-game engines for the KS-04 3D handheld console.
 * All 4 games run at gentle fixed tick intervals strictly while open so page FPS stays maxed.
 */

export type ArcadeGameId = 'snake' | 'pong' | 'bricks' | 'flappy';

export interface ArcadeGameMeta {
  id: ArcadeGameId;
  code: string;
  title: string;
  subtitle: string;
  tickMs: number;
  hint: string;
}

export const ARCADE_GAMES: readonly ArcadeGameMeta[] = [
  {
    id: 'snake',
    code: '01',
    title: 'KS-SNAKE',
    subtitle: 'Classic pixel runner',
    tickMs: 165,
    hint: 'DIAL / TOP: TURN  ·  ARROWS: STEER  ·  BOT: CLOSE',
  },
  {
    id: 'pong',
    code: '02',
    title: 'PONG DUEL',
    subtitle: 'First to 5 vs CPU',
    tickMs: 48,
    hint: 'DIAL / TOP / ↑↓: PADDLE  ·  WHEEL: NEXT  ·  BOT: CLOSE',
  },
  {
    id: 'bricks',
    code: '03',
    title: 'BRICK BREAK',
    subtitle: 'Retro orange smasher',
    tickMs: 48,
    hint: 'DIAL / TOP / ←→: MOVE  ·  WHEEL: NEXT  ·  BOT: CLOSE',
  },
  {
    id: 'flappy',
    code: '04',
    title: 'ORBIT HOP',
    subtitle: 'One-button gate hopper',
    tickMs: 48,
    hint: 'TOP / DIAL / SPACE: HOP  ·  WHEEL: NEXT  ·  BOT: CLOSE',
  },
];

// Normalized logical arena dimensions (scaled inside OLED canvas)
export const ARCADE_W = 912;
export const ARCADE_H = 560;

/* --------------------------------------------------------------------------
 * 01 · KS-SNAKE (16 x 10 grid, edge wrap)
 * -------------------------------------------------------------------------- */
export const SNAKE_COLS = 16;
export const SNAKE_ROWS = 10;

export interface MiniSnakePoint {
  x: number;
  y: number;
}

export interface MiniSnakeState {
  snake: MiniSnakePoint[];
  dir: 'up' | 'down' | 'left' | 'right';
  food: MiniSnakePoint;
  score: number;
  gameOver: boolean;
}

export function spawnSnakeFood(snake: MiniSnakePoint[], seed = 0): MiniSnakePoint {
  for (let i = 0; i < SNAKE_COLS * SNAKE_ROWS; i++) {
    const idx = (seed + i * 37) % (SNAKE_COLS * SNAKE_ROWS);
    const fx = idx % SNAKE_COLS;
    const fy = Math.floor(idx / SNAKE_COLS);
    if (!snake.some((s) => s.x === fx && s.y === fy)) {
      return { x: fx, y: fy };
    }
  }
  return { x: 1, y: 1 };
}

export function createInitialSnakeState(): MiniSnakeState {
  const snake: MiniSnakePoint[] = [
    { x: 6, y: 5 },
    { x: 5, y: 5 },
    { x: 4, y: 5 },
  ];
  return {
    snake,
    dir: 'right',
    food: spawnSnakeFood(snake, 58),
    score: 0,
    gameOver: false,
  };
}

export function turnSnakeDir(
  current: MiniSnakeState['dir'],
  turn: 'cw' | 'ccw',
): MiniSnakeState['dir'] {
  const order: MiniSnakeState['dir'][] = ['up', 'right', 'down', 'left'];
  const idx = order.indexOf(current);
  const delta = turn === 'cw' ? 1 : -1;
  return order[(idx + delta + order.length) % order.length];
}

export function stepMiniSnake(prev: MiniSnakeState): MiniSnakeState {
  if (prev.gameOver) return prev;
  const head = prev.snake[0];
  let nx = head.x;
  let ny = head.y;
  if (prev.dir === 'up') ny -= 1;
  else if (prev.dir === 'down') ny += 1;
  else if (prev.dir === 'left') nx -= 1;
  else nx += 1;

  nx = (nx + SNAKE_COLS) % SNAKE_COLS;
  ny = (ny + SNAKE_ROWS) % SNAKE_ROWS;

  if (prev.snake.some((s) => s.x === nx && s.y === ny)) {
    return { ...prev, gameOver: true };
  }

  const ate = nx === prev.food.x && ny === prev.food.y;
  const nextSnake = [{ x: nx, y: ny }, ...prev.snake];
  if (!ate) nextSnake.pop();
  const nextScore = ate ? prev.score + 1 : prev.score;
  const nextFood = ate
    ? spawnSnakeFood(nextSnake, nextScore * 19 + nx * 7 + ny * 11)
    : prev.food;

  return {
    snake: nextSnake,
    dir: prev.dir,
    food: nextFood,
    score: nextScore,
    gameOver: false,
  };
}

/* --------------------------------------------------------------------------
 * 02 · PONG DUEL (Player left vs smart CPU right, first to 5)
 * -------------------------------------------------------------------------- */
export const PONG_PADDLE_H = 112;
export const PONG_PADDLE_W = 18;
export const PONG_BALL_R = 11;

export interface PongState {
  playerY: number;
  cpuY: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  playerScore: number;
  cpuScore: number;
  playerDir: -1 | 0 | 1;
  gameOver: boolean;
  winner: 'player' | 'cpu' | null;
}

export function createInitialPongState(): PongState {
  return {
    playerY: ARCADE_H / 2 - PONG_PADDLE_H / 2,
    cpuY: ARCADE_H / 2 - PONG_PADDLE_H / 2,
    ballX: ARCADE_W / 2,
    ballY: ARCADE_H / 2,
    vx: 11,
    vy: 5.5,
    playerScore: 0,
    cpuScore: 0,
    playerDir: 0,
    gameOver: false,
    winner: null,
  };
}

export function stepPongState(prev: PongState): PongState {
  if (prev.gameOver) return prev;

  const maxPadY = ARCADE_H - PONG_PADDLE_H - 12;
  const playerY = Math.max(12, Math.min(maxPadY, prev.playerY + prev.playerDir * 14));

  // Beatable CPU tracking slightly slower than peak ball speed
  const cpuCenter = prev.cpuY + PONG_PADDLE_H / 2;
  const diff = prev.ballY - cpuCenter;
  const cpuMove = Math.max(-8.2, Math.min(8.2, diff * 0.2));
  const cpuY = Math.max(12, Math.min(maxPadY, prev.cpuY + cpuMove));

  let ballX = prev.ballX + prev.vx;
  let ballY = prev.ballY + prev.vy;
  let vx = prev.vx;
  let vy = prev.vy;

  if (ballY - PONG_BALL_R <= 10) {
    ballY = 10 + PONG_BALL_R;
    vy = Math.abs(vy);
  } else if (ballY + PONG_BALL_R >= ARCADE_H - 10) {
    ballY = ARCADE_H - 10 - PONG_BALL_R;
    vy = -Math.abs(vy);
  }

  const leftPadX = 36 + PONG_PADDLE_W;
  const rightPadX = ARCADE_W - 36 - PONG_PADDLE_W;

  if (
    vx < 0 &&
    ballX - PONG_BALL_R <= leftPadX &&
    ballX >= 30 &&
    ballY >= playerY - 6 &&
    ballY <= playerY + PONG_PADDLE_H + 6
  ) {
    ballX = leftPadX + PONG_BALL_R;
    const hitOffset = (ballY - (playerY + PONG_PADDLE_H / 2)) / (PONG_PADDLE_H / 2);
    vx = Math.min(18, Math.abs(vx) + 0.8);
    vy = hitOffset * 11.5;
  } else if (
    vx > 0 &&
    ballX + PONG_BALL_R >= rightPadX &&
    ballX <= ARCADE_W - 30 &&
    ballY >= cpuY - 6 &&
    ballY <= cpuY + PONG_PADDLE_H + 6
  ) {
    ballX = rightPadX - PONG_BALL_R;
    const hitOffset = (ballY - (cpuY + PONG_PADDLE_H / 2)) / (PONG_PADDLE_H / 2);
    vx = -Math.min(18, Math.abs(vx) + 0.5);
    vy = hitOffset * 10.5;
  }

  let playerScore = prev.playerScore;
  let cpuScore = prev.cpuScore;
  let gameOver = false;
  let winner: PongState['winner'] = null;

  if (ballX < 0) {
    cpuScore += 1;
    if (cpuScore >= 5) {
      gameOver = true;
      winner = 'cpu';
    } else {
      ballX = ARCADE_W / 2;
      ballY = ARCADE_H / 2;
      vx = 10.5;
      vy = (cpuScore % 2 === 0 ? 1 : -1) * 5.2;
    }
  } else if (ballX > ARCADE_W) {
    playerScore += 1;
    if (playerScore >= 5) {
      gameOver = true;
      winner = 'player';
    } else {
      ballX = ARCADE_W / 2;
      ballY = ARCADE_H / 2;
      vx = -10.5;
      vy = (playerScore % 2 === 0 ? -1 : 1) * 5.2;
    }
  }

  return {
    playerY,
    cpuY,
    ballX,
    ballY,
    vx,
    vy,
    playerScore,
    cpuScore,
    playerDir: prev.playerDir,
    gameOver,
    winner,
  };
}

/* --------------------------------------------------------------------------
 * 03 · BRICK BREAK (7 x 4 retro blocks, 3 lives)
 * -------------------------------------------------------------------------- */
export const BRICK_COLS = 7;
export const BRICK_ROWS = 4;
export const BRICK_PAD_W = 148;
export const BRICK_PAD_H = 18;
export const BRICK_BALL_R = 10;

export interface BrickItem {
  x: number;
  y: number;
  w: number;
  h: number;
  row: number;
  alive: boolean;
}

export interface BrickBreakState {
  paddleX: number;
  paddleDir: -1 | 0 | 1;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  bricks: BrickItem[];
  score: number;
  lives: number;
  gameOver: boolean;
  won: boolean;
}

function makeBricks(): BrickItem[] {
  const list: BrickItem[] = [];
  const gap = 12;
  const sideMargin = 48;
  const bw = (ARCADE_W - sideMargin * 2 - gap * (BRICK_COLS - 1)) / BRICK_COLS;
  const bh = 30;
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      list.push({
        x: sideMargin + c * (bw + gap),
        y: 54 + r * (bh + gap),
        w: bw,
        h: bh,
        row: r,
        alive: true,
      });
    }
  }
  return list;
}

export function createInitialBrickState(): BrickBreakState {
  return {
    paddleX: ARCADE_W / 2 - BRICK_PAD_W / 2,
    paddleDir: 0,
    ballX: ARCADE_W / 2,
    ballY: ARCADE_H - 96,
    vx: 8.5,
    vy: -9.5,
    bricks: makeBricks(),
    score: 0,
    lives: 3,
    gameOver: false,
    won: false,
  };
}

export function stepBrickState(prev: BrickBreakState): BrickBreakState {
  if (prev.gameOver) return prev;

  const maxPadX = ARCADE_W - BRICK_PAD_W - 14;
  const paddleX = Math.max(14, Math.min(maxPadX, prev.paddleX + prev.paddleDir * 16));

  let ballX = prev.ballX + prev.vx;
  let ballY = prev.ballY + prev.vy;
  let vx = prev.vx;
  let vy = prev.vy;
  let score = prev.score;
  let lives = prev.lives;
  let gameOver = false;
  let won = false;

  if (ballX - BRICK_BALL_R <= 10) {
    ballX = 10 + BRICK_BALL_R;
    vx = Math.abs(vx);
  } else if (ballX + BRICK_BALL_R >= ARCADE_W - 10) {
    ballX = ARCADE_W - 10 - BRICK_BALL_R;
    vx = -Math.abs(vx);
  }
  if (ballY - BRICK_BALL_R <= 10) {
    ballY = 10 + BRICK_BALL_R;
    vy = Math.abs(vy);
  }

  const padY = ARCADE_H - 46;
  if (
    vy > 0 &&
    ballY + BRICK_BALL_R >= padY &&
    ballY <= padY + BRICK_PAD_H &&
    ballX >= paddleX - 8 &&
    ballX <= paddleX + BRICK_PAD_W + 8
  ) {
    ballY = padY - BRICK_BALL_R;
    const hitOffset = (ballX - (paddleX + BRICK_PAD_W / 2)) / (BRICK_PAD_W / 2);
    vx = hitOffset * 12.5;
    if (Math.abs(vx) < 2.2) vx = vx < 0 ? -2.2 : 2.2;
    vy = -Math.abs(vy);
  }

  let bricks = prev.bricks;
  for (let i = 0; i < prev.bricks.length; i++) {
    const b = prev.bricks[i];
    if (!b.alive) continue;
    if (
      ballX + BRICK_BALL_R >= b.x &&
      ballX - BRICK_BALL_R <= b.x + b.w &&
      ballY + BRICK_BALL_R >= b.y &&
      ballY - BRICK_BALL_R <= b.y + b.h
    ) {
      bricks = prev.bricks.map((item, idx) =>
        idx === i ? { ...item, alive: false } : item,
      );
      vy = -vy;
      score += 10;
      break;
    }
  }

  if (bricks.every((b) => !b.alive)) {
    gameOver = true;
    won = true;
  } else if (ballY > ARCADE_H + 14) {
    lives -= 1;
    if (lives <= 0) {
      gameOver = true;
    } else {
      ballX = paddleX + BRICK_PAD_W / 2;
      ballY = ARCADE_H - 96;
      vx = lives % 2 === 0 ? 8.5 : -8.5;
      vy = -9.5;
    }
  }

  return {
    paddleX,
    paddleDir: prev.paddleDir,
    ballX,
    ballY,
    vx,
    vy,
    bricks,
    score,
    lives,
    gameOver,
    won,
  };
}

/* --------------------------------------------------------------------------
 * 04 · ORBIT HOP (One-button retro gate hopper)
 * -------------------------------------------------------------------------- */
export interface FlappyGate {
  x: number;
  gapY: number;
  scored: boolean;
}

export interface FlappyState {
  playerY: number;
  velY: number;
  gates: FlappyGate[];
  score: number;
  gameOver: boolean;
  tickCount: number;
}

const FLAPPY_GAP_H = 166;
const FLAPPY_GATE_W = 58;
const FLAPPY_PLAYER_X = 216;
const FLAPPY_PLAYER_R = 18;

export function createInitialFlappyState(): FlappyState {
  return {
    playerY: ARCADE_H / 2 - 20,
    velY: 0,
    gates: [
      { x: ARCADE_W - 60, gapY: 220, scored: false },
      { x: ARCADE_W + 260, gapY: 310, scored: false },
      { x: ARCADE_W + 580, gapY: 185, scored: false },
    ],
    score: 0,
    gameOver: false,
    tickCount: 0,
  };
}

export function hopFlappy(prev: FlappyState): FlappyState {
  if (prev.gameOver) return createInitialFlappyState();
  return { ...prev, velY: -13.5 };
}

export function stepFlappyState(prev: FlappyState): FlappyState {
  if (prev.gameOver) return prev;

  const tickCount = prev.tickCount + 1;
  const velY = Math.min(15, prev.velY + 1.18);
  const playerY = prev.playerY + velY;
  let score = prev.score;
  let gameOver = false;

  if (playerY - FLAPPY_PLAYER_R <= 10 || playerY + FLAPPY_PLAYER_R >= ARCADE_H - 10) {
    return { ...prev, playerY: Math.max(28, Math.min(ARCADE_H - 28, playerY)), velY, gameOver: true, tickCount };
  }

  let gates = prev.gates.map((g) => ({ ...g, x: g.x - 8.5 }));
  const rightMost = Math.max(...gates.map((g) => g.x));

  gates = gates.map((g) => {
    if (!g.scored && g.x + FLAPPY_GATE_W < FLAPPY_PLAYER_X - FLAPPY_PLAYER_R) {
      score += 1;
      return { ...g, scored: true };
    }
    return g;
  });

  if (gates[0] && gates[0].x + FLAPPY_GATE_W < -20) {
    const nextGapY = 128 + ((tickCount * 73 + score * 47) % (ARCADE_H - 260));
    gates = [...gates.slice(1), { x: rightMost + 320, gapY: nextGapY, scored: false }];
  }

  for (const g of gates) {
    const hitX =
      FLAPPY_PLAYER_X + FLAPPY_PLAYER_R > g.x &&
      FLAPPY_PLAYER_X - FLAPPY_PLAYER_R < g.x + FLAPPY_GATE_W;
    if (hitX) {
      const topBottom = g.gapY - FLAPPY_GAP_H / 2;
      const botTop = g.gapY + FLAPPY_GAP_H / 2;
      if (playerY - FLAPPY_PLAYER_R < topBottom || playerY + FLAPPY_PLAYER_R > botTop) {
        gameOver = true;
        break;
      }
    }
  }

  return { playerY, velY, gates, score, gameOver, tickCount };
}

export type ActiveArcadeState =
  | { kind: 'snake'; data: MiniSnakeState }
  | { kind: 'pong'; data: PongState }
  | { kind: 'bricks'; data: BrickBreakState }
  | { kind: 'flappy'; data: FlappyState };

export function createArcadeGame(id: ArcadeGameId): ActiveArcadeState {
  if (id === 'snake') return { kind: 'snake', data: createInitialSnakeState() };
  if (id === 'pong') return { kind: 'pong', data: createInitialPongState() };
  if (id === 'bricks') return { kind: 'bricks', data: createInitialBrickState() };
  return { kind: 'flappy', data: createInitialFlappyState() };
}

export function stepArcadeGame(state: ActiveArcadeState): ActiveArcadeState {
  if (state.kind === 'snake') return { kind: 'snake', data: stepMiniSnake(state.data) };
  if (state.kind === 'pong') return { kind: 'pong', data: stepPongState(state.data) };
  if (state.kind === 'bricks') return { kind: 'bricks', data: stepBrickState(state.data) };
  return { kind: 'flappy', data: stepFlappyState(state.data) };
}

export function getNextArcadeGameId(current: ArcadeGameId, delta: 1 | -1 = 1): ArcadeGameId {
  const idx = ARCADE_GAMES.findIndex((g) => g.id === current);
  const safeIdx = idx === -1 ? 0 : idx;
  return ARCADE_GAMES[(safeIdx + delta + ARCADE_GAMES.length) % ARCADE_GAMES.length].id;
}

export { FLAPPY_GAP_H, FLAPPY_GATE_W, FLAPPY_PLAYER_R, FLAPPY_PLAYER_X };
