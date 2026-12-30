import React, {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { X } from 'lucide-react';
import { playTactileSound } from '../../utils/tactileSound';
import { PERSONAL_INFO } from '../../config/portfolioData';
import {
  buildConnectMailDraft,
  CONSOLE_ACTIONS,
  cycleConnectTopic,
  detectWebGLSupport,
  moveConsoleSelection,
  resolveClearHintState,
  resolveTopicOnHintChange,
  type CollaborationArea,
  type ConnectTopic,
  type ConsolePowerState,
  type ConsoleTriggerId,
} from '../connect/connectConsoleModel';
import {
  ARCADE_GAMES,
  ARCADE_H,
  ARCADE_W,
  BRICK_PAD_W,
  PONG_PADDLE_H,
  createArcadeGame,
  getNextArcadeGameId,
  hopFlappy,
  stepArcadeGame,
  turnSnakeDir,
  type ActiveArcadeState,
  type ArcadeGameId,
} from '../connect/connectArcadeGames';

export type { CollaborationArea };

export interface ConnectHint {
  area?: CollaborationArea;
  projectTitle?: string;
}

interface ConnectSectionProps {
  connectHint?: ConnectHint | null;
  onClearConnectHint?: () => void;
  theme?: 'light' | 'dark';
}

const preloadConnectConsole3D = () => import('../connect/ConnectConsole3D');
const LazyConnectConsole3D = React.lazy(preloadConnectConsole3D);

const BOOT_DURATION_MS = 2100;

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

interface ConsoleErrorBoundaryProps {
  fallback: React.ReactNode;
  onError?: () => void;
  children: React.ReactNode;
}

interface ConsoleErrorBoundaryState {
  hasError: boolean;
}

class ConsoleErrorBoundary extends Component<
  ConsoleErrorBoundaryProps,
  ConsoleErrorBoundaryState
> {
  state: ConsoleErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ConsoleErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError?.();
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function readDocumentTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';
}

export const ConnectSection: React.FC<ConnectSectionProps> = ({
  connectHint,
  onClearConnectHint,
  theme,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const bootRafRef = useRef<number | null>(null);
  const lastLiveMsgRef = useRef<string>('');
  const prevProjectTitleRef = useRef<string | undefined>(connectHint?.projectTitle);

  const initialHint = resolveTopicOnHintChange(connectHint);
  const [isNearViewport, setIsNearViewport] = useState<boolean>(() =>
    initialHint.shouldAutoBoot || typeof IntersectionObserver === 'undefined',
  );

  const [powerState, setPowerState] = useState<ConsolePowerState>(() =>
    initialHint.shouldAutoBoot ? 'active' : 'standby',
  );
  const [bootProgress, setBootProgress] = useState<number>(() =>
    initialHint.shouldAutoBoot ? 1 : 0,
  );
  const [activeTopic, setActiveTopic] = useState<ConnectTopic>(
    () => initialHint.topic,
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>(
    'idle',
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() =>
    detectWebGLSupport(),
  );
  const [consoleCrashed, setConsoleCrashed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [observedTheme, setObservedTheme] = useState<'light' | 'dark'>(
    readDocumentTheme,
  );
  // null = Contact menu, 0..3 = Arcade cartridge picker
  const [arcadeMenuIndex, setArcadeMenuIndex] = useState<number | null>(null);
  const [arcadeGame, setArcadeGame] = useState<ActiveArcadeState | null>(null);
  const [isStageOnScreen, setIsStageOnScreen] = useState<boolean>(true);
  const [osdToast, setOsdToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const resolvedTheme = theme ?? observedTheme;

  const showOsdToast = useCallback((text: string) => {
    setOsdToast(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setOsdToast(null);
    }, 1200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Track exact viewport visibility so active arcade game timers auto-pause off-screen
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsStageOnScreen(entry.isIntersecting);
        }
      },
      { rootMargin: '80px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Lightweight fixed-interval game tick (ZERO RAF overhead; pauses when hidden/off-screen/gameOver)
  const arcadeGameKind = arcadeGame?.kind ?? null;
  const arcadeGameOver = arcadeGame?.data.gameOver ?? false;
  useEffect(() => {
    if (!arcadeGameKind || arcadeGameOver || powerState !== 'active' || !isStageOnScreen) {
      return;
    }
    const meta = ARCADE_GAMES.find((g) => g.id === arcadeGameKind);
    const tickMs = meta?.tickMs ?? 60;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setArcadeGame((prev) => (prev ? stepArcadeGame(prev) : null));
    }, tickMs);
    return () => window.clearInterval(id);
  }, [arcadeGameKind, arcadeGameOver, isStageOnScreen, powerState]);

  const cancelBootAnimation = useCallback(() => {
    if (bootRafRef.current !== null) {
      window.cancelAnimationFrame(bootRafRef.current);
      bootRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelBootAnimation();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [cancelBootAnimation]);

  // Preload the Three.js console chunk quietly during desktop browser idle (skip eager preload on
  // mobile / data-saver connections where IntersectionObserver loads it right before scroll-in).
  useEffect(() => {
    if (typeof window === 'undefined' || !webglAvailable) return;
    const isCoarsePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    const navConnection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (isCoarsePointer || navConnection?.saveData) return;

    let idleId: number | null = null;
    let timerId: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const triggerPreload = () => {
      void preloadConnectConsole3D();
    };
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(triggerPreload, { timeout: 3200 });
    } else {
      timerId = window.setTimeout(triggerPreload, 2600);
    }
    return () => {
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [webglAvailable]);

  useEffect(() => {
    if (isNearViewport) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1400px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isNearViewport]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (theme) return;
    setObservedTheme(readDocumentTheme());
    const observer = new MutationObserver(() => {
      setObservedTheme(readDocumentTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, [theme]);

  useEffect(() => {
    const resolved = resolveTopicOnHintChange(connectHint);
    if (resolved.shouldAutoBoot) {
      cancelBootAnimation();
      setPowerState('active');
      setBootProgress(1);
      setActiveTopic(resolved.topic);
    } else if (prevProjectTitleRef.current && !connectHint?.projectTitle) {
      setActiveTopic(resolveClearHintState());
    }
    prevProjectTitleRef.current = connectHint?.projectTitle;
  }, [cancelBootAnimation, connectHint]);

  const announceStatus = useCallback((baseMessage: string) => {
    // Append a non-breaking space when repeating identical messages so VoiceOver re-announces.
    const nextMessage =
      baseMessage === lastLiveMsgRef.current ? `${baseMessage}\u00A0` : baseMessage;
    lastLiveMsgRef.current = nextMessage;
    setLiveAnnouncement('');
    window.requestAnimationFrame(() => setLiveAnnouncement(nextMessage));
  }, []);

  const handleCopyEmail = useCallback(async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    let succeeded = false;
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.contact.email);
      succeeded = true;
    } catch {
      try {
        succeeded = legacyCopy(PERSONAL_INFO.contact.email);
      } catch {
        succeeded = false;
      }
    }

    setCopyStatus(succeeded ? 'copied' : 'failed');
    announceStatus(succeeded ? 'Email copied to clipboard' : 'Copy failed');

    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      setLiveAnnouncement('');
    }, 2200);
  }, [announceStatus]);

  const mailDraft = useMemo(
    () =>
      buildConnectMailDraft(
        PERSONAL_INFO.contact.email,
        activeTopic,
        connectHint?.projectTitle,
      ),
    [activeTopic, connectHint?.projectTitle],
  );

  const putToSleep = useCallback(() => {
    playTactileSound('poweroff');
    cancelBootAnimation();
    setArcadeGame(null);
    setArcadeMenuIndex(null);
    setOsdToast(null);
    setPowerState('standby');
    setBootProgress(0);
    announceStatus('Console in standby');
  }, [announceStatus, cancelBootAnimation]);

  const handleTogglePower = useCallback(() => {
    playTactileSound('plug');
    cancelBootAnimation();

    if (powerState === 'standby') {
      if (reducedMotion) {
        setPowerState('active');
        setBootProgress(1);
        announceStatus('Console powered on');
        return;
      }

      playTactileSound('boot');
      setPowerState('booting');
      setBootProgress(0);
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / BOOT_DURATION_MS);
        setBootProgress(progress);

        if (progress < 1) {
          bootRafRef.current = window.requestAnimationFrame(tick);
        } else {
          bootRafRef.current = null;
          setPowerState('active');
          setBootProgress(1);
          announceStatus('Console powered on');
        }
      };

      bootRafRef.current = window.requestAnimationFrame(tick);
      return;
    }

    putToSleep();
  }, [announceStatus, cancelBootAnimation, powerState, putToSleep, reducedMotion]);

  const performArcadePrimaryAction = useCallback(() => {
    setArcadeGame((prev) => {
      if (!prev) return null;
      if (prev.data.gameOver) {
        playTactileSound('detent');
        return createArcadeGame(prev.kind);
      }
      if (prev.kind === 'snake') {
        playTactileSound('detent');
        return { kind: 'snake', data: { ...prev.data, dir: turnSnakeDir(prev.data.dir, 'cw') } };
      }
      if (prev.kind === 'flappy') {
        playTactileSound('detent');
        return { kind: 'flappy', data: hopFlappy(prev.data) };
      }
      if (prev.kind === 'pong') {
        // Smart one-button paddle assist: move toward the ball!
        const targetDir: -1 | 1 =
          prev.data.ballY < prev.data.playerY + PONG_PADDLE_H / 2 ? -1 : 1;
        const maxPadY = ARCADE_H - PONG_PADDLE_H - 12;
        return {
          kind: 'pong',
          data: {
            ...prev.data,
            playerY: Math.max(12, Math.min(maxPadY, prev.data.playerY + targetDir * 36)),
          },
        };
      }
      // bricks: nudge paddle smoothly toward incoming ball
      const targetDir: -1 | 1 =
        prev.data.ballX < prev.data.paddleX + BRICK_PAD_W / 2 ? -1 : 1;
      const maxPadX = ARCADE_W - BRICK_PAD_W - 14;
      return {
        kind: 'bricks',
        data: {
          ...prev.data,
          paddleX: Math.max(14, Math.min(maxPadX, prev.data.paddleX + targetDir * 44)),
        },
      };
    });
  }, []);

  const launchArcadeGameByIndex = useCallback((idx: number) => {
    const safeIdx = ((idx % ARCADE_GAMES.length) + ARCADE_GAMES.length) % ARCADE_GAMES.length;
    const gameId: ArcadeGameId = ARCADE_GAMES[safeIdx].id;
    playTactileSound('detent');
    setArcadeMenuIndex(safeIdx);
    setArcadeGame(createArcadeGame(gameId));
  }, []);

  const handleMoveSelection = useCallback(
    (delta: 1 | -1) => {
      playTactileSound('detent');
      if (arcadeGame) {
        performArcadePrimaryAction();
        return;
      }
      if (arcadeMenuIndex !== null) {
        setArcadeMenuIndex((prev) =>
          (((prev ?? 0) + delta) % ARCADE_GAMES.length + ARCADE_GAMES.length) %
          ARCADE_GAMES.length,
        );
        return;
      }
      setSelectedIndex((current) => moveConsoleSelection(current, delta));
    },
    [arcadeGame, arcadeMenuIndex, performArcadePrimaryAction],
  );

  const handleCycleTopic = useCallback(
    (delta: 1 | -1) => {
      setActiveTopic((current) => {
        const next = cycleConnectTopic(current, delta);
        if (powerState === 'active' && !arcadeGame && arcadeMenuIndex === null) {
          showOsdToast(`TOPIC: ${next.toUpperCase()}`);
        }
        return next;
      });
    },
    [arcadeGame, arcadeMenuIndex, powerState, showOsdToast],
  );

  // Side Wheel (Knob): Opens Arcade picker and cycles through all 4 games
  const handleSideWheelSpin = useCallback(() => {
    playTactileSound('detent');
    if (powerState === 'standby') {
      handleTogglePower();
      return;
    }
    if (powerState !== 'active') return;

    if (arcadeGame) {
      const nextId = getNextArcadeGameId(arcadeGame.kind, 1);
      const nextIdx = ARCADE_GAMES.findIndex((g) => g.id === nextId);
      setArcadeMenuIndex(nextIdx >= 0 ? nextIdx : 0);
      setArcadeGame(createArcadeGame(nextId));
      return;
    }

    if (arcadeMenuIndex === null) {
      setArcadeMenuIndex(0);
      return;
    }

    setArcadeMenuIndex((prev) => ((prev ?? 0) + 1) % ARCADE_GAMES.length);
  }, [arcadeGame, arcadeMenuIndex, handleTogglePower, powerState]);

  // First Side Button (Top Btn): OK / Open Arcade / Launch Game / Primary Action
  const handleSideTopPress = useCallback(() => {
    playTactileSound('detent');
    if (powerState === 'standby') {
      handleTogglePower();
      return;
    }
    if (powerState !== 'active') return;

    if (arcadeGame) {
      performArcadePrimaryAction();
      return;
    }

    if (arcadeMenuIndex !== null) {
      launchArcadeGameByIndex(arcadeMenuIndex);
      return;
    }

    setArcadeMenuIndex(0);
  }, [
    arcadeGame,
    arcadeMenuIndex,
    handleTogglePower,
    launchArcadeGameByIndex,
    performArcadePrimaryAction,
    powerState,
  ]);

  // Second Side Button (Bottom Btn): Close Game -> Close Arcade -> Sleep Console
  const handleSideBottomPress = useCallback(() => {
    playTactileSound('detent');
    if (powerState === 'standby') {
      handleTogglePower();
      return;
    }
    if (arcadeGame) {
      setArcadeGame(null);
      return;
    }
    if (arcadeMenuIndex !== null) {
      setArcadeMenuIndex(null);
      return;
    }
    putToSleep();
  }, [arcadeGame, arcadeMenuIndex, handleTogglePower, powerState, putToSleep]);

  const handleScreenArcadeClick = useCallback(
    (u: number, v: number) => {
      if (arcadeGame) {
        performArcadePrimaryAction();
        return;
      }
      if (arcadeMenuIndex !== null) {
        // Map OLED top-down coordinates to the 2x2 cartridge picker grid
        const x = u * 1024;
        const y = (1 - v) * 768;
        if (x >= 84 && x <= 940 && y >= 140 && y <= 644) {
          const col = x < 512 ? 0 : 1;
          const row = y < 392 ? 0 : 1;
          launchArcadeGameByIndex(row * 2 + col);
        }
      }
    },
    [arcadeGame, arcadeMenuIndex, launchArcadeGameByIndex, performArcadePrimaryAction],
  );

  const handleClearProjectHint = useCallback(() => {
    setActiveTopic(resolveClearHintState());
    onClearConnectHint?.();
  }, [onClearConnectHint]);

  const handleTriggerAction = useCallback(
    (actionId: ConsoleTriggerId) => {
      if (actionId === 'copy') {
        void handleCopyEmail();
        return;
      }
      if (actionId === 'email') {
        window.location.href = mailDraft.mailtoHref;
        return;
      }
      if (actionId === 'github') {
        window.open(PERSONAL_INFO.contact.github, '_blank', 'noopener,noreferrer');
        return;
      }
      if (actionId === 'linkedin') {
        window.open(PERSONAL_INFO.contact.linkedin, '_blank', 'noopener,noreferrer');
        return;
      }
      if (actionId === 'instagram') {
        window.open(PERSONAL_INFO.contact.instagram, '_blank', 'noopener,noreferrer');
      }
    },
    [handleCopyEmail, mailDraft.mailtoHref],
  );

  // Global keyboard support strictly while Arcade menu or a game is active
  // so Arrow keys, Space, Enter, and Escape work immediately without refocusing the div.
  useEffect(() => {
    if (powerState !== 'active' || (arcadeGame === null && arcadeMenuIndex === null)) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        if (arcadeGame) {
          setArcadeGame(null);
        } else {
          setArcadeMenuIndex(null);
        }
        return;
      }

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (arcadeGame) {
          performArcadePrimaryAction();
        } else if (arcadeMenuIndex !== null) {
          launchArcadeGameByIndex(arcadeMenuIndex);
        }
        return;
      }

      if (arcadeGame) {
        if (arcadeGame.kind === 'snake') {
          const dirMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
            ArrowUp: 'up',
            ArrowDown: 'down',
            ArrowLeft: 'left',
            ArrowRight: 'right',
          };
          const opp: Record<string, string> = {
            up: 'down',
            down: 'up',
            left: 'right',
            right: 'left',
          };
          const nextDir = dirMap[event.key];
          if (nextDir) {
            event.preventDefault();
            setArcadeGame((prev) =>
              prev && prev.kind === 'snake' && prev.data.dir !== opp[nextDir]
                ? { kind: 'snake', data: { ...prev.data, dir: nextDir } }
                : prev,
            );
          }
        } else if (arcadeGame.kind === 'pong') {
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            const dir: -1 | 1 = event.key === 'ArrowUp' ? -1 : 1;
            setArcadeGame((prev) =>
              prev && prev.kind === 'pong'
                ? { kind: 'pong', data: { ...prev.data, playerDir: dir } }
                : prev,
            );
          }
        } else if (arcadeGame.kind === 'bricks') {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const dir: -1 | 1 = event.key === 'ArrowLeft' ? -1 : 1;
            setArcadeGame((prev) =>
              prev && prev.kind === 'bricks'
                ? { kind: 'bricks', data: { ...prev.data, paddleDir: dir } }
                : prev,
            );
          }
        } else if (arcadeGame.kind === 'flappy' && event.key === 'ArrowUp') {
          event.preventDefault();
          setArcadeGame((prev) =>
            prev && prev.kind === 'flappy'
              ? { kind: 'flappy', data: hopFlappy(prev.data) }
              : prev,
          );
        }
        return;
      }

      if (arcadeMenuIndex !== null) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          handleSideWheelSpin();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          playTactileSound('detent');
          setArcadeMenuIndex(
            (prev) => ((prev ?? 0) - 1 + ARCADE_GAMES.length) % ARCADE_GAMES.length,
          );
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        setArcadeGame((prev) =>
          prev && prev.kind === 'pong'
            ? { kind: 'pong', data: { ...prev.data, playerDir: 0 } }
            : prev,
        );
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        setArcadeGame((prev) =>
          prev && prev.kind === 'bricks'
            ? { kind: 'bricks', data: { ...prev.data, paddleDir: 0 } }
            : prev,
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    arcadeGame,
    arcadeMenuIndex,
    handleSideWheelSpin,
    launchArcadeGameByIndex,
    performArcadePrimaryAction,
    powerState,
  ]);

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    // While Arcade menu or a game is active, the single window key listener handles input cleanly
    if (powerState === 'active' && (arcadeGame !== null || arcadeMenuIndex !== null)) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (powerState === 'standby') {
        handleTogglePower();
        return;
      }
      if (arcadeGame) {
        performArcadePrimaryAction();
        return;
      }
      if (arcadeMenuIndex !== null) {
        launchArcadeGameByIndex(arcadeMenuIndex);
        return;
      }
      if (powerState === 'active') {
        const action = CONSOLE_ACTIONS[selectedIndex];
        if (action) {
          handleTriggerAction(action.id);
        }
      }
      return;
    }

    if (arcadeGame && powerState === 'active') {
      if (event.key === 'Escape') {
        event.preventDefault();
        setArcadeGame(null);
        return;
      }
      if (arcadeGame.kind === 'snake') {
        const dirMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
          ArrowUp: 'up',
          ArrowDown: 'down',
          ArrowLeft: 'left',
          ArrowRight: 'right',
        };
        const opp: Record<string, string> = {
          up: 'down',
          down: 'up',
          left: 'right',
          right: 'left',
        };
        const nextDir = dirMap[event.key];
        if (nextDir) {
          event.preventDefault();
          setArcadeGame((prev) =>
            prev && prev.kind === 'snake' && prev.data.dir !== opp[nextDir]
              ? { kind: 'snake', data: { ...prev.data, dir: nextDir } }
              : prev,
          );
          return;
        }
      } else if (arcadeGame.kind === 'pong') {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          const dir: -1 | 1 = event.key === 'ArrowUp' ? -1 : 1;
          setArcadeGame((prev) =>
            prev && prev.kind === 'pong'
              ? { kind: 'pong', data: { ...prev.data, playerDir: dir } }
              : prev,
          );
          return;
        }
      } else if (arcadeGame.kind === 'bricks') {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const dir: -1 | 1 = event.key === 'ArrowLeft' ? -1 : 1;
          setArcadeGame((prev) =>
            prev && prev.kind === 'bricks'
              ? { kind: 'bricks', data: { ...prev.data, paddleDir: dir } }
              : prev,
          );
          return;
        }
      } else if (arcadeGame.kind === 'flappy') {
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          setArcadeGame((prev) =>
            prev && prev.kind === 'flappy'
              ? { kind: 'flappy', data: hopFlappy(prev.data) }
              : prev,
          );
          return;
        }
      }
    }

    if (arcadeMenuIndex !== null && powerState === 'active') {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        handleSideWheelSpin();
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        playTactileSound('detent');
        setArcadeMenuIndex((prev) => ((prev ?? 0) - 1 + ARCADE_GAMES.length) % ARCADE_GAMES.length);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setArcadeMenuIndex(null);
        return;
      }
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      handleMoveSelection(-1);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      handleMoveSelection(1);
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handleCycleTopic(-1);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleCycleTopic(1);
      return;
    }

    if (event.key === 'Escape' && powerState !== 'standby') {
      event.preventDefault();
      putToSleep();
    }
  };

  const fallbackCard = (
    <div className="connect-fallback-card">
      <div className="connect-fallback-header">
        <span className="connect-fallback-brand">KS-04 CONSOLE</span>
        <span className="connect-fallback-state" data-state={powerState}>
          {powerState === 'standby'
            ? 'STANDBY'
            : powerState === 'booting'
              ? 'BOOTING…'
              : 'ACTIVE'}
        </span>
      </div>

      {powerState === 'standby' ? (
        <div className="connect-fallback-standby">
          <p className="connect-fallback-standby-title">Stay tuned</p>
          <p className="connect-fallback-standby-sub">
            Select &ldquo;plug in cable&rdquo; below to boot Connect OS.
          </p>
        </div>
      ) : (
        <div className="connect-fallback-menu">
          {connectHint?.projectTitle && (
            <div className="connect-project-chip">
              <span>Re: {connectHint.projectTitle}</span>
              {onClearConnectHint && (
                <button
                  type="button"
                  onClick={handleClearProjectHint}
                  className="connect-project-clear"
                  aria-label="Clear project reference"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {CONSOLE_ACTIONS.map((action, index) => {
            const isSelected = selectedIndex === index;
            return (
              <button
                key={action.id}
                type="button"
                className="connect-fallback-row"
                data-selected={isSelected ? '' : undefined}
                onClick={() => {
                  setSelectedIndex(index);
                  handleTriggerAction(action.id);
                }}
              >
                <span className="connect-fallback-row-index">
                  0{index + 1}
                </span>
                <span className="connect-fallback-row-text">
                  <span className="connect-fallback-row-label">
                    {action.label}
                  </span>
                  <span className="connect-fallback-row-sub">
                    {action.sublabel}
                  </span>
                </span>
                <span className="connect-fallback-row-badge">
                  {action.id === 'copy'
                    ? copyStatus === 'copied'
                      ? 'Copied!'
                      : copyStatus === 'failed'
                        ? 'Failed'
                        : 'COPY'
                    : 'OPEN ↗'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const shouldRender3D = webglAvailable && !consoleCrashed;
  const shouldMount3D =
    isNearViewport || powerState !== 'standby' || Boolean(connectHint?.projectTitle);

  return (
    <section
      id="connect"
      ref={sectionRef}
      className="portfolio-section connect-stage-section connect-video-stage"
    >
      <div className="section-container connect-stage-container">
        <div className="connect-stage-content reveal-card">
          <h2 className="connect-stage-heading">Get in touch</h2>

          <div
            className="connect-console-stage"
            data-state={powerState}
            tabIndex={0}
            role="region"
            aria-label="Interactive 3D contact console with built-in retro arcade. Spin the side wheel to change games, press top side button for OK or play, bottom side button to close, or use arrow keys."
            onKeyDown={handleStageKeyDown}
            onKeyUp={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                setArcadeGame((prev) =>
                  prev && prev.kind === 'pong'
                    ? { kind: 'pong', data: { ...prev.data, playerDir: 0 } }
                    : prev,
                );
              }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                setArcadeGame((prev) =>
                  prev && prev.kind === 'bricks'
                    ? { kind: 'bricks', data: { ...prev.data, paddleDir: 0 } }
                    : prev,
                );
              }
            }}
          >
            {shouldRender3D ? (
              shouldMount3D ? (
                <ConsoleErrorBoundary
                  fallback={fallbackCard}
                  onError={() => setConsoleCrashed(true)}
                >
                  <Suspense fallback={null}>
                    <LazyConnectConsole3D
                      theme={resolvedTheme}
                      powerState={powerState}
                      bootProgress={bootProgress}
                      selectedIndex={selectedIndex}
                      activeTopic={activeTopic}
                      projectTitle={connectHint?.projectTitle}
                      copyStatus={copyStatus}
                      reducedMotion={reducedMotion}
                      osdToast={osdToast}
                      arcadeMenuIndex={arcadeMenuIndex}
                      arcadeGame={arcadeGame}
                      onTogglePower={handleTogglePower}
                      onMoveSelection={handleMoveSelection}
                      onCycleTopic={handleCycleTopic}
                      onSideTopPress={handleSideTopPress}
                      onSideBottomPress={handleSideBottomPress}
                      onSideWheelSpin={handleSideWheelSpin}
                      onScreenArcadeClick={handleScreenArcadeClick}
                      onTriggerAction={handleTriggerAction}
                      onClearProjectHint={handleClearProjectHint}
                      onContextLost={() => setWebglAvailable(false)}
                    />
                  </Suspense>
                </ConsoleErrorBoundary>
              ) : null
            ) : (
              fallbackCard
            )}
          </div>

          <div className="connect-cable-dock" data-state={powerState}>
            <button
              type="button"
              onClick={handleTogglePower}
              className="connect-cable-pill"
              data-state={powerState}
              aria-pressed={powerState !== 'standby'}
            >
              <span>
                {powerState === 'standby'
                  ? 'plug in cable'
                  : 'unplug cable'}
              </span>
            </button>
          </div>

          <p className="connect-arcade-hint">
            <strong>WHEEL:</strong> CHANGE GAME · <strong>TOP BTN:</strong> OK / PLAY ·{' '}
            <strong>BOT BTN:</strong> CLOSE
          </p>

          <div className="visually-hidden">
            <a href={mailDraft.mailtoHref}>Send Email</a>
            <button type="button" onClick={handleCopyEmail}>
              Copy Email
            </button>
            <a
              href={PERSONAL_INFO.contact.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href={PERSONAL_INFO.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              href={PERSONAL_INFO.contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <span role="status">{liveAnnouncement}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
