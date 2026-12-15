import React, { useEffect, useRef } from 'react';
import {
  CONNECT_TOPICS,
  type ConnectTopic,
  type ConsolePowerState,
  type ConsoleTriggerId,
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
  onTogglePower: () => void;
  onMoveSelection: (delta: 1 | -1) => void;
  onCycleTopic: (delta: 1 | -1) => void;
  onTriggerAction: (actionId: ConsoleTriggerId) => void;
  onClearProjectHint: () => void;
  onContextLost: () => void;
}

export const ConnectConsole3D: React.FC<ConnectConsole3DProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef<ConnectConsole3DProps>(props);
  propsRef.current = props;

  const prevTopicRef = useRef<ConnectTopic>(props.activeTopic);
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
  ]);

  useEffect(() => {
    const prevTopic = prevTopicRef.current;
    const nextTopic = props.activeTopic;
    prevTopicRef.current = nextTopic;

    if (prevTopic === nextTopic) return;
    const len = CONNECT_TOPICS.length;
    const oldIdx = CONNECT_TOPICS.indexOf(prevTopic);
    const newIdx = CONNECT_TOPICS.indexOf(nextTopic);
    if (oldIdx === -1 || newIdx === -1) return;

    const half = Math.floor(len / 2);
    const diff = ((newIdx - oldIdx + len + half) % len) - half;
    if (diff !== 0) {
      sceneApiRef.current?.nudgeDial(diff * DIAL_STEP_RAD);
    }
  }, [props.activeTopic]);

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
