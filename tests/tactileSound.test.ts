import { describe, expect, it } from 'bun:test';
import {
  isTactileSoundEnabled,
  playTactileSound,
  setTactileSoundEnabled,
  subscribeTactileSound,
  toggleTactileSound,
} from '../src/utils/tactileSound';

describe('tactileSound', () => {
  it('defaults to muted and toggles cleanly while notifying subscribers', () => {
    setTactileSoundEnabled(false);
    expect(isTactileSoundEnabled()).toBe(false);

    const events: boolean[] = [];
    const unsubscribe = subscribeTactileSound((next) => events.push(next));

    expect(toggleTactileSound()).toBe(true);
    expect(isTactileSoundEnabled()).toBe(true);
    expect(toggleTactileSound()).toBe(false);
    expect(isTactileSoundEnabled()).toBe(false);

    unsubscribe();
    setTactileSoundEnabled(true);
    setTactileSoundEnabled(false);

    expect(events).toEqual([true, false]);
  });

  it('safely no-ops playback in non-browser environments', () => {
    setTactileSoundEnabled(true);
    expect(() => {
      playTactileSound('detent');
      playTactileSound('plug');
      playTactileSound('boot');
      playTactileSound('poweroff');
      playTactileSound('shutter');
      playTactileSound('stamp');
      playTactileSound('page');
    }).not.toThrow();
    setTactileSoundEnabled(false);
  });
});
