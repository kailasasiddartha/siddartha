import { describe, expect, it } from 'bun:test';
import {
  detectWebGLSupport,
  resolveClearHintState,
  resolveTopicOnHintChange,
} from '../src/components/connect/connectConsoleModel';

describe('Connect hint & WebGL detection helpers', () => {
  it('auto-boots with project area (or General when omitted) when projectTitle is present', () => {
    expect(resolveTopicOnHintChange({ projectTitle: 'Aavarata' })).toEqual({
      shouldAutoBoot: true,
      topic: 'General',
    });
    expect(
      resolveTopicOnHintChange({ projectTitle: 'Kavacha', area: 'Systems & Security' })
    ).toEqual({
      shouldAutoBoot: true,
      topic: 'Systems & Security',
    });
  });

  it('resets topic to General when project hint is cleared', () => {
    expect(resolveClearHintState()).toBe('General');
  });

  it('detects WebGL availability safely from a canvas probe', () => {
    expect(detectWebGLSupport(() => ({ getContext: () => null }))).toBe(false);
    expect(detectWebGLSupport(() => ({ getContext: () => ({}) }))).toBe(true);
    expect(
      detectWebGLSupport(() => {
        throw new Error('Blocked');
      })
    ).toBe(false);
  });
});
