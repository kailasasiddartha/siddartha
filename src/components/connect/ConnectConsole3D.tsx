import React, { useEffect, useRef } from 'react';
import {
  CONSOLE_ACTIONS,
  type ActiveArcadeState,
  type ConnectTopic,
  type ConsolePowerState,
  type ConsoleScreenPalette,
  type ConsoleTriggerId,
  type MiniSnakeState,
} from './connectConsoleModel';
import {
  createConnectConsoleController,
  type SceneApi,
} from './connectConsoleController';
import { DIAL_STEP_RAD } from './connectConsoleRig';

export interface ConnectConsole3DProps {
  theme: 'light' | 'dark';
  powerState: ConsolePowerState;
  bootProgress: number;
  selectedIndex: number;
  activeTopic: ConnectTopic;
  projectTitle?: string;
  copyStatus: 'idle' | 'copied' | 'failed';
  reducedMotion: boolean;
  screenPalette?: ConsoleScreenPalette;
  showTopicPill?: boolean;
  osdToast?: string | null;
  snakeGame?: MiniSnakeState | null;
  arcadeMenuIndex?: number | null;
  arcadeGame?: ActiveArcadeState | null;
  onTogglePower: () => void;
  onMoveSelection: (delta: 1 | -1) => void;
  onCycleTopic: (delta: 1 | -1) => void;
  onSideTopPress?: () => void;
  onSideBottomPress?: () => void;
  onSideWheelSpin?: () => void;
  onScreenArcadeClick?: (u: number, v: number) => void;
  onTriggerAction: (actionId: ConsoleTriggerId) => void;
  onClearProjectHint: () => void;
  onContextLost: () => void;
}

export const ConnectConsole3D: React.FC<ConnectConsole3DProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef<ConnectConsole3DProps>(props);
  propsRef.current = props;

  const prevSelectedRef = useRef<number>(props.selectedIndex);
  const sceneApiRef = useRef<SceneApi | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const controller = createConnectConsoleController(
      container,
      canvas,
      () => propsRef.current,
    );
    if (!controller) return;

    sceneApiRef.current = controller.api;
    return () => {
      sceneApiRef.current = null;
      controller.dispose();
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.syncThemeAndLed();
  }, [props.theme]);

  useEffect(() => {
    sceneApiRef.current?.redrawScreen();
  }, [
    props.powerState,
    props.bootProgress,
    props.selectedIndex,
    props.activeTopic,
    props.projectTitle,
    props.copyStatus,
    props.reducedMotion,
    props.screenPalette,
    props.showTopicPill,
    props.osdToast,
    props.snakeGame,
    props.arcadeMenuIndex,
    props.arcadeGame,
  ]);

  useEffect(() => {
    const prevIdx = prevSelectedRef.current;
    const nextIdx = props.selectedIndex;
    prevSelectedRef.current = nextIdx;

    if (prevIdx === nextIdx) return;
    const len = CONSOLE_ACTIONS.length;
    const forward = (nextIdx - prevIdx + len) % len;
    const step = forward === len - 1 ? -1 : forward;
    if (step !== 0) {
      sceneApiRef.current?.nudgeDial(-step * DIAL_STEP_RAD);
    }
  }, [props.selectedIndex]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      <canvas
        ref={canvasRef}
        className="connect-console-canvas"
        aria-hidden="true"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          touchAction: 'pan-y',
        }}
      />
    </div>
  );
};

export default ConnectConsole3D;
