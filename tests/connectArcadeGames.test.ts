import { describe, expect, it } from 'bun:test';
import {
  ARCADE_GAMES,
  createArcadeGame,
  getNextArcadeGameId,
  hopFlappy,
  stepArcadeGame,
  stepBrickState,
  stepFlappyState,
  stepPongState,
  createInitialBrickState,
  createInitialFlappyState,
  createInitialPongState,
} from '../src/components/connect/connectArcadeGames';

describe('connectArcadeGames', () => {
  it('cycles across all 4 arcade games cleanly', () => {
    expect(ARCADE_GAMES.length).toBe(4);
    expect(getNextArcadeGameId('snake', 1)).toBe('pong');
    expect(getNextArcadeGameId('pong', 1)).toBe('bricks');
    expect(getNextArcadeGameId('bricks', 1)).toBe('flappy');
    expect(getNextArcadeGameId('flappy', 1)).toBe('snake');
    expect(getNextArcadeGameId('snake', -1)).toBe('flappy');
  });

  it('creates and steps every game safely without NaN', () => {
    for (const meta of ARCADE_GAMES) {
      let state = createArcadeGame(meta.id);
      for (let i = 0; i < 6; i++) {
        state = stepArcadeGame(state);
      }
      expect(state.kind).toBe(meta.id);
      expect(typeof state.data.gameOver).toBe('boolean');
    }
  });

  it('advances Pong ball and scores properly on exit', () => {
    const start = createInitialPongState();
    const stepped = stepPongState(start);
    expect(stepped.ballX).toBeGreaterThan(start.ballX);

    const scored = stepPongState({ ...start, ballX: 999, vx: 12 });
    expect(scored.playerScore).toBe(1);
  });

  it('moves Brick Break ball and bounces off walls cleanly', () => {
    const start = createInitialBrickState();
    const stepped = stepBrickState(start);
    expect(stepped.ballY).toBeLessThan(start.ballY);

    const bounced = stepBrickState({ ...start, ballX: 5, vx: -9 });
    expect(bounced.vx).toBeGreaterThan(0);
  });

  it('hops and applies gravity in Orbit Hop', () => {
    const start = createInitialFlappyState();
    const hopped = hopFlappy(start);
    expect(hopped.velY).toBeLessThan(0);
    const fallen = stepFlappyState(hopped);
    expect(fallen.velY).toBeGreaterThan(hopped.velY);
  });
});
