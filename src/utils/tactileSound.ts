/**
 * Zero-asset Web Audio API tactile micro-sound synthesizer.
 * Muted by default (opt-in via header toggle) and safe in SSR/test environments.
 */

export type TactileSoundKind =
  | 'detent'
  | 'plug'
  | 'boot'
  | 'poweroff'
  | 'shutter'
  | 'stamp'
  | 'page';

const STORAGE_KEY = 'sk_tactile_sound';

let enabled = false;
let audioCtx: AudioContext | null = null;
let lastPlayMs = 0;
let lastPlayKind: TactileSoundKind | null = null;
const listeners = new Set<(next: boolean) => void>();

function readInitialPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

enabled = readInitialPreference();

export function isTactileSoundEnabled(): boolean {
  return enabled;
}

export function setTactileSoundEnabled(next: boolean): void {
  if (enabled === next) return;
  enabled = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
  listeners.forEach((cb) => cb(enabled));
  if (next) {
    playTactileSound('detent');
  }
}

export function toggleTactileSound(): boolean {
  const next = !enabled;
  setTactileSoundEnabled(next);
  return next;
}

export function subscribeTactileSound(listener: (next: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTactileSound(kind: TactileSoundKind): void {
  if (!enabled || typeof window === 'undefined') return;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  // Prevent duplicate identical micro-sounds triggered synchronously in the same tick
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (kind === lastPlayKind && nowMs - lastPlayMs < 30) {
    return;
  }
  lastPlayKind = kind;
  lastPlayMs = nowMs;

  const now = ctx.currentTime;

  if (kind === 'detent') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.022);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
    return;
  }

  if (kind === 'plug') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
    return;
  }

  if (kind === 'boot') {
    // Classic handheld two-note ascending fifth chime with a subtle sparkle tail
    const notes = [
      { freq: 523.25, offset: 0.28, dur: 0.16, peak: 0.075 },
      { freq: 783.99, offset: 0.42, dur: 0.24, peak: 0.085 },
      { freq: 1046.5, offset: 0.56, dur: 0.34, peak: 0.06 },
    ];
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.offset);
      gain.gain.setValueAtTime(0.0001, now + note.offset);
      gain.gain.linearRampToValueAtTime(note.peak, now + note.offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.offset + note.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + note.offset);
      osc.stop(now + note.offset + note.dur + 0.02);
    }
    return;
  }

  if (kind === 'poweroff') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(84, now + 0.22);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
    return;
  }

  if (kind === 'stamp') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.075);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
    return;
  }

  if (kind === 'shutter' || kind === 'page') {
    const duration = kind === 'shutter' ? 0.035 : 0.028;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(kind === 'shutter' ? 2400 : 1200, now);
    filter.Q.setValueAtTime(kind === 'shutter' ? 1.8 : 1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(kind === 'shutter' ? 0.09 : 0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }
}
