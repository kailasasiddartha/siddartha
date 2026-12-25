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

const BOOT_DURATION_MS = 1100;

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

  const resolvedTheme = theme ?? observedTheme;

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

  // Preload the Three.js console chunk quietly during browser idle so scrolling past
  // Certificates into Connect never stalls waiting to parse 566 KB of JS mid-scroll.
  useEffect(() => {
    if (typeof window === 'undefined' || !webglAvailable) return;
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
      idleId = win.requestIdleCallback(triggerPreload, { timeout: 2200 });
    } else {
      timerId = window.setTimeout(triggerPreload, 1400);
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
    cancelBootAnimation();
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

  const handleMoveSelection = useCallback((delta: 1 | -1) => {
    playTactileSound('detent');
    setSelectedIndex((current) => moveConsoleSelection(current, delta));
  }, []);

  const handleCycleTopic = useCallback((delta: 1 | -1) => {
    setActiveTopic((current) => cycleConnectTopic(current, delta));
  }, []);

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

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (powerState === 'standby') {
        handleTogglePower();
      } else if (powerState === 'active') {
        const action = CONSOLE_ACTIONS[selectedIndex];
        if (action) {
          handleTriggerAction(action.id);
        }
      }
      return;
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
            aria-label="Interactive 3D contact console. Press Enter or Space to toggle power or activate the selected action, Up and Down arrows to select an action, Left and Right arrows to cycle collaboration topic, and Escape to put to sleep."
            onKeyDown={handleStageKeyDown}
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
                      onTogglePower={handleTogglePower}
                      onMoveSelection={handleMoveSelection}
                      onCycleTopic={handleCycleTopic}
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
