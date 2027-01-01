import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  hitTestScreenUv,
  renderConsolePowerOff,
  renderConsoleScreen,
  type ActiveArcadeState,
  type ConnectTopic,
  type ConsoleActionId,
  type ConsolePowerState,
  type ConsoleScreenPalette,
  type ConsoleTriggerId,
  type MiniSnakeState,
} from './connectConsoleModel';
import {
  CAMERA_FOV_DEG,
  DRAG_THRESHOLD_PX,
  HOVER_PARALLAX_RAD,
  PITCH_MAX,
  STANDBY_PITCH,
  STANDBY_ROLL,
  STANDBY_YAW,
  YAW_MAX,
  clamp,
  clampDragYawOffset,
  computeCameraPlacement,
  stepSpring,
  type ConsoleTheme,
  type InteractiveTargetKey,
  type PressableControlKey,
} from './connectConsoleRig';
import {
  addStudioLights,
  applyConsoleThemeMaterials,
  buildConsoleHardwareRig,
  createConsoleMaterials,
  updateCableTubeGeometry,
  type ControlMotionState,
} from './connectConsoleHardware';

export interface ConnectConsoleControllerProps {
  theme: ConsoleTheme;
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

export interface SceneApi {
  syncThemeAndLed: () => void;
  redrawScreen: () => void;
  nudgeDial: (deltaRadians: number) => void;
}

export interface ConnectConsoleController {
  api: SceneApi;
  dispose: () => void;
}

interface HitResult {
  key: InteractiveTargetKey;
  uv?: THREE.Vector2;
}

function resolveCursor(
  isDragging: boolean,
  hoveredTarget: InteractiveTargetKey | null,
  powerState: ConsolePowerState,
  hoveredActionId: ConsoleActionId | null,
  hoveredClearProject: boolean,
  hasArcadeActive: boolean,
): string {
  if (isDragging) return 'grabbing';
  if (!hoveredTarget) return 'default';
  if (hoveredTarget === 'body') {
    return powerState === 'standby' ? 'pointer' : 'grab';
  }
  if (hoveredTarget === 'screen') {
    const hasClickableTarget =
      powerState === 'standby' ||
      hasArcadeActive ||
      (powerState === 'active' &&
        (hoveredActionId !== null || hoveredClearProject));
    return hasClickableTarget ? 'pointer' : 'grab';
  }
  return 'pointer';
}

function isPressableControl(key: InteractiveTargetKey): key is PressableControlKey {
  return (
    key !== 'screen' &&
    key !== 'body' &&
    key !== 'side-wheel' &&
    key !== 'side-top' &&
    key !== 'side-bottom'
  );
}

function dispatchConsoleClick(
  hit: HitResult,
  current: ConnectConsoleControllerProps,
  triggerButtonPress: (key: PressableControlKey, depth?: number) => void,
  triggerSidePress: (which: 'top' | 'bottom') => void,
  spinSideWheel: () => void,
): void {
  if (hit.key === 'side-top') {
    triggerSidePress('top');
    if (current.onSideTopPress) {
      current.onSideTopPress();
    } else {
      current.onTogglePower();
    }
    return;
  }

  if (hit.key === 'side-bottom') {
    triggerSidePress('bottom');
    if (current.onSideBottomPress) {
      current.onSideBottomPress();
    } else {
      current.onTogglePower();
    }
    return;
  }

  if (hit.key === 'side-wheel') {
    spinSideWheel();
    if (current.powerState === 'standby') {
      current.onTogglePower();
    } else if (current.onSideWheelSpin) {
      current.onSideWheelSpin();
    } else {
      current.onCycleTopic(1);
    }
    return;
  }

  if (hit.key === 'power') {
    triggerSidePress('bottom');
    current.onTogglePower();
    return;
  }

  if (current.powerState === 'standby') {
    if (isPressableControl(hit.key)) {
      triggerButtonPress(hit.key);
    } else {
      triggerSidePress('bottom');
    }
    current.onTogglePower();
    return;
  }

  if (current.powerState !== 'active') {
    if (isPressableControl(hit.key)) {
      triggerButtonPress(hit.key);
    }
    return;
  }

  switch (hit.key) {
    case 'dpad-up':
      triggerButtonPress('dpad-up');
      current.onMoveSelection(-1);
      break;
    case 'dpad-down':
      triggerButtonPress('dpad-down');
      current.onMoveSelection(1);
      break;
    case 'dpad-left':
      triggerButtonPress('dpad-left');
      current.onCycleTopic(-1);
      break;
    case 'dpad-right':
      triggerButtonPress('dpad-right');
      current.onCycleTopic(1);
      break;
    case 'btn-instagram':
      triggerButtonPress('btn-instagram');
      current.onTriggerAction('instagram');
      break;
    case 'btn-email':
      triggerButtonPress('btn-email');
      current.onTriggerAction('email');
      break;
    case 'btn-github':
      triggerButtonPress('btn-github');
      current.onTriggerAction('github');
      break;
    case 'dial':
      triggerButtonPress('dial');
      current.onMoveSelection(1);
      break;
    case 'screen': {
      if (!hit.uv) break;
      if (
        (current.arcadeGame || typeof current.arcadeMenuIndex === 'number') &&
        current.onScreenArcadeClick
      ) {
        current.onScreenArcadeClick(hit.uv.x, hit.uv.y);
        break;
      }
      // Clicking the bottom-right "SIDE WHEEL → 4 GAMES" footer bar opens Arcade directly
      const sx = hit.uv.x * SCREEN_WIDTH;
      const sy = (1 - hit.uv.y) * SCREEN_HEIGHT;
      if (sx >= 560 && sy >= 680 && current.onSideWheelSpin) {
        spinSideWheel();
        current.onSideWheelSpin();
        break;
      }
      const screenHit = hitTestScreenUv(
        hit.uv.x,
        hit.uv.y,
        Boolean(current.projectTitle?.trim()),
        current.selectedIndex,
      );
      if (screenHit?.type === 'clear-project') {
        current.onClearProjectHint();
      } else if (screenHit?.type === 'toggle-page') {
        current.onMoveSelection(1);
        current.onMoveSelection(1);
      } else if (screenHit?.type === 'row') {
        current.onTriggerAction(screenHit.actionId);
      }
      break;
    }
    case 'body':
      break;
  }
}

function snapButtonSprings(
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): boolean {
  let changed = false;
  (Object.keys(controlMotion) as PressableControlKey[]).forEach((key) => {
    const motion = controlMotion[key];
    if (motion.offsetZ !== 0) {
      motion.offsetZ = 0;
      motion.velZ = 0;
      motion.target.position.z = motion.restZ;
      changed = true;
    }
  });
  return changed;
}

function stepButtonSprings(
  controlMotion: Record<PressableControlKey, ControlMotionState>,
  pressedControl: PressableControlKey | null,
  isDragging: boolean,
  dt: number,
): boolean {
  let active = false;
  (Object.keys(controlMotion) as PressableControlKey[]).forEach((key) => {
    const motion = controlMotion[key];
    const holdDepth = pressedControl === key && !isDragging ? -0.015 : 0;
    const step = stepSpring(motion.offsetZ, motion.velZ, holdDepth, 340, 26, dt);
    motion.offsetZ = step.value;
    motion.velZ = step.velocity;
    motion.target.position.z = motion.restZ + motion.offsetZ;
    if (!step.settled) {
      active = true;
    }
  });
  return active;
}

export function createConnectConsoleController(
  container: HTMLDivElement,
  canvas: HTMLCanvasElement,
  getProps: () => ConnectConsoleControllerProps,
): ConnectConsoleController | null {
  const disposables: Array<{ dispose(): void }> = [];
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    getProps().onContextLost();
    return null;
  }

  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const maxPixelRatio = isCoarsePointer ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();

  let envRT: THREE.WebGLRenderTarget | null = null;
  let envInitRaf = 0;
  let isDisposed = false;

  const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, 1, 0.1, 30);
  addStudioLights(scene, isCoarsePointer);

  // Defer RoomEnvironment PMREM shader compilation off the mount frame (and skip on touch phones
  // where 4-point studio lights already provide crisp speculars without mobile GPU compile stalls).
  if (!isCoarsePointer) {
    envInitRaf = window.requestAnimationFrame(() => {
      envInitRaf = 0;
      if (isDisposed) return;
      const env = new RoomEnvironment();
      const pmrem = new THREE.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(env, 0.03);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.52;
      env.dispose();
      pmrem.dispose();
      needsRender = true;
      if (isVisible && !isPageHidden) {
        wakeLoop();
      }
    });
  }

  // 1024x768 native OLED canvas with mipmaps + 8x anisotropy so minified OLED text stays razor-sharp
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = SCREEN_WIDTH;
  screenCanvas.height = SCREEN_HEIGHT;
  const screenCtx = screenCanvas.getContext('2d');
  if (!screenCtx) {
    if (envInitRaf !== 0) window.cancelAnimationFrame(envInitRaf);
    renderer.dispose();
    getProps().onContextLost();
    return null;
  }

  const screenTexture = track(new THREE.CanvasTexture(screenCanvas));
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  screenTexture.generateMipmaps = true;
  screenTexture.minFilter = THREE.LinearMipmapLinearFilter;
  screenTexture.magFilter = THREE.LinearFilter;

  const materials = createConsoleMaterials();
  if (isCoarsePointer) {
    materials.chassis.metalness = 0.02;
  }
  Object.values(materials).forEach((mat) => track(mat));
  materials.screen.map = screenTexture;

  const {
    consoleGroup,
    dialGroup,
    sideWheelGroup,
    sideTopMotion,
    sideBotMotion,
    glassMesh,
    usbPlugGroup,
    cableMesh,
    interactiveMeshes,
    raycastTargets,
    controlMotion,
  } = buildConsoleHardwareRig(scene, materials, track, isCoarsePointer);

  let sideWheelAngle = 0;
  let targetSideWheelAngle = 0;
  let sideWheelVel = 0;

  let yaw = getProps().powerState === 'standby' ? STANDBY_YAW : 0;
  let pitch = getProps().powerState === 'standby' ? STANDBY_PITCH : 0;
  let roll = getProps().powerState === 'standby' ? STANDBY_ROLL : 0;
  let yawVel = 0;
  let pitchVel = 0;
  let rollVel = 0;

  let dragYawOffset = 0;
  let dragPitchOffset = 0;
  let hoverParallaxX = 0;
  let hoverParallaxY = 0;

  const UNPLUGGED_OFFSET_Y = -0.78;
  let dialAngle = 0;
  let targetDialAngle = 0;
  let dialVel = 0;
  let plugOffsetY = getProps().powerState === 'standby' ? UNPLUGGED_OFFSET_Y : 0;
  let plugVelY = 0;

  let hoveredActionId: ConsoleActionId | null = null;
  let hoveredClearProject = false;
  let hoveredTarget: InteractiveTargetKey | null = null;

  let activePointerId: number | null = null;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerLastX = 0;
  let pointerLastY = 0;
  let maxTravelPx = 0;
  let isDragging = false;
  let isCaptured = false;
  let pressedControl: PressableControlKey | null = null;
  let pointerDownHit: HitResult | null = null;

  let isVisible = true;
  let isPageHidden = document.hidden;
  let rafId = 0;
  let hoverRafId = 0;
  let pendingHoverX = 0;
  let pendingHoverY = 0;
  let lastTickMs = 0;
  let lastThrottledRenderMs = 0;
  let lastBootDrawMs = 0;
  let lastRenderedBoot = -1;
  let needsRender = true;
  let lastCablePoseKey = '';
  const STANDBY_OLED_MS = 85;
  const BOOT_OLED_FRAME_MS = 16;
  const SLEEP_COLLAPSE_MS = 260;

  let lastPowerState: ConsolePowerState = getProps().powerState;
  let sleepCollapseStartMs = 0;
  let bodyKickY = 0;
  let bodyKickVelY = 0;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  const redrawOled = (pulsePhase?: number): void => {
    const current = getProps();
    renderConsoleScreen(screenCtx, {
      powerState: current.powerState,
      bootProgress: current.bootProgress,
      selectedIndex: current.selectedIndex,
      activeTopic: current.activeTopic,
      projectTitle: current.projectTitle,
      copyStatus: current.copyStatus,
      theme: current.theme,
      hoveredActionId: current.powerState === 'active' ? hoveredActionId : null,
      hoveredClearProject:
        current.powerState === 'active' ? hoveredClearProject : false,
      pulsePhase,
      screenPalette: current.screenPalette,
      showTopicPill: current.showTopicPill,
      osdToast: current.osdToast,
      snakeGame: current.snakeGame,
      arcadeMenuIndex: current.arcadeMenuIndex,
      arcadeGame: current.arcadeGame,
    });
    screenTexture.needsUpdate = true;
    lastRenderedBoot = current.bootProgress;
    needsRender = true;
  };

  const syncCursor = (): void => {
    const current = getProps();
    const hasArcadeActive =
      Boolean(current.arcadeGame) || typeof current.arcadeMenuIndex === 'number';
    canvas.style.cursor = resolveCursor(
      isDragging,
      hoveredTarget,
      current.powerState,
      hoveredActionId,
      hoveredClearProject,
      hasArcadeActive,
    );
  };

  const updateHoverParallaxFromPointer = (
    clientX: number,
    clientY: number,
  ): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(-(((clientY - rect.top) / rect.height) * 2 - 1), -1, 1);
    hoverParallaxX = nx * HOVER_PARALLAX_RAD;
    hoverParallaxY = -ny * HOVER_PARALLAX_RAD;
  };

  const raycastAtClientPoint = (
    clientX: number,
    clientY: number,
  ): HitResult | null => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    if (hits.length === 0) return null;
    const firstHit = hits[0];
    const key = interactiveMeshes.get(firstHit.object);
    return key ? { key, uv: firstHit.uv } : null;
  };

  const syncCableToPose = (): void => {
    const quantizedY = Math.round(consoleGroup.position.y * 80);
    const poseKey = `${yaw.toFixed(3)}:${pitch.toFixed(3)}:${roll.toFixed(3)}:${plugOffsetY.toFixed(3)}:${quantizedY}`;
    if (poseKey !== lastCablePoseKey) {
      lastCablePoseKey = poseKey;
      updateCableTubeGeometry(cableMesh, consoleGroup, plugOffsetY);
    }
  };

  const cancelFrame = (): void => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const scheduleFrame = (): void => {
    if (rafId !== 0 || !isVisible || isPageHidden) return;
    rafId = window.requestAnimationFrame(tick);
  };

  const wakeLoop = (): void => {
    needsRender = true;
    // Only reset frame timestamp when resuming an idle loop so active frame dt stays accurate
    if (rafId === 0) {
      lastTickMs = 0;
    }
    scheduleFrame();
  };

  const triggerSidePress = (which: 'top' | 'bottom'): void => {
    const motion = which === 'top' ? sideTopMotion : sideBotMotion;
    if (getProps().reducedMotion) {
      motion.offsetX = 0;
      motion.velX = 0;
      motion.target.position.x = motion.restX;
      return;
    }
    motion.offsetX = -0.044;
    motion.velX = 0;
    motion.target.position.x = motion.restX + motion.offsetX;
    wakeLoop();
  };

  const spinSideWheel = (): void => {
    targetSideWheelAngle += Math.PI / 3;
    wakeLoop();
  };

  const triggerButtonPress = (key: PressableControlKey, depth = -0.024): void => {
    const motion = controlMotion[key];
    if (!motion) return;
    if (getProps().reducedMotion) {
      motion.offsetZ = 0;
      motion.velZ = 0;
      motion.target.position.z = motion.restZ;
      return;
    }
    motion.offsetZ = depth;
    motion.velZ = 0;
    motion.target.position.z = motion.restZ + depth;
    wakeLoop();
  };

  const tick = (now: number): void => {
    rafId = 0;
    if (!isVisible || isPageHidden) return;

    const current = getProps();
    const dt =
      lastTickMs > 0
        ? Math.min(0.05, Math.max(0.001, (now - lastTickMs) / 1000))
        : 0.016;
    lastTickMs = now;

    const isStandby = current.powerState === 'standby';
    const baseYaw = isStandby ? STANDBY_YAW : 0;
    const baseRoll = isStandby ? STANDBY_ROLL : 0;

    const basePitch = isStandby ? STANDBY_PITCH : 0;
    const targetYaw = isDragging
      ? clamp(baseYaw + dragYawOffset, -YAW_MAX, YAW_MAX)
      : clamp(
          baseYaw + (current.reducedMotion ? 0 : hoverParallaxX),
          -YAW_MAX,
          YAW_MAX,
        );
    const targetPitch = isDragging
      ? clamp(basePitch + dragPitchOffset, -PITCH_MAX, PITCH_MAX)
      : clamp(
          basePitch + (current.reducedMotion ? 0 : hoverParallaxY),
          -PITCH_MAX,
          PITCH_MAX,
        );
    const targetRoll = baseRoll;

    let springsActive = false;

    if (current.reducedMotion) {
      if (
        yaw !== targetYaw ||
        pitch !== targetPitch ||
        roll !== targetRoll ||
        dialAngle !== targetDialAngle
      ) {
        yaw = targetYaw;
        pitch = targetPitch;
        roll = targetRoll;
        dialAngle = targetDialAngle;
        yawVel = 0;
        pitchVel = 0;
        rollVel = 0;
        dialVel = 0;
        needsRender = true;
      }
      if (snapButtonSprings(controlMotion)) {
        needsRender = true;
      }
    } else {
      const stiffness = isDragging ? 380 : 145;
      const damping = isDragging ? 36 : 20;
      const yawStep = stepSpring(yaw, yawVel, targetYaw, stiffness, damping, dt);
      const pitchStep = stepSpring(pitch, pitchVel, targetPitch, stiffness, damping, dt);
      const rollStep = stepSpring(roll, rollVel, targetRoll, 145, 20, dt);
      const dialStep = stepSpring(dialAngle, dialVel, targetDialAngle, 220, 22, dt);

      yaw = yawStep.value;
      yawVel = yawStep.velocity;
      pitch = pitchStep.value;
      pitchVel = pitchStep.velocity;
      roll = rollStep.value;
      rollVel = rollStep.velocity;
      dialAngle = dialStep.value;
      dialVel = dialStep.velocity;

      const sideTopStep = stepSpring(sideTopMotion.offsetX, sideTopMotion.velX, 0, 340, 26, dt);
      sideTopMotion.offsetX = sideTopStep.value;
      sideTopMotion.velX = sideTopStep.velocity;
      sideTopMotion.target.position.x = sideTopMotion.restX + sideTopMotion.offsetX;

      const sideBotStep = stepSpring(sideBotMotion.offsetX, sideBotMotion.velX, 0, 340, 26, dt);
      sideBotMotion.offsetX = sideBotStep.value;
      sideBotMotion.velX = sideBotStep.velocity;
      sideBotMotion.target.position.x = sideBotMotion.restX + sideBotMotion.offsetX;

      const sideWheelStep = stepSpring(sideWheelAngle, sideWheelVel, targetSideWheelAngle, 220, 20, dt);
      sideWheelAngle = sideWheelStep.value;
      sideWheelVel = sideWheelStep.velocity;
      sideWheelGroup.rotation.x = sideWheelAngle;

      const buttonsActive = stepButtonSprings(
        controlMotion,
        pressedControl,
        isDragging,
        dt,
      );
      if (
        !yawStep.settled ||
        !pitchStep.settled ||
        !rollStep.settled ||
        !dialStep.settled ||
        !sideTopStep.settled ||
        !sideBotStep.settled ||
        !sideWheelStep.settled ||
        buttonsActive
      ) {
        springsActive = true;
        needsRender = true;
      }
    }

    let kickOffsetY = 0;
    if (current.reducedMotion) {
      bodyKickY = 0;
      bodyKickVelY = 0;
    } else if (bodyKickY !== 0 || bodyKickVelY !== 0) {
      const kickStep = stepSpring(bodyKickY, bodyKickVelY, 0, 260, 18, dt);
      bodyKickY = kickStep.value;
      bodyKickVelY = kickStep.velocity;
      kickOffsetY = bodyKickY;
      if (!kickStep.settled) {
        springsActive = true;
        needsRender = true;
      }
    }

    consoleGroup.position.y = current.reducedMotion
      ? 0
      : Math.sin(now * 0.0016) * 0.026 + kickOffsetY;
    consoleGroup.rotation.set(pitch, yaw, roll);
    dialGroup.rotation.z = dialAngle;
    const isPlugged = current.powerState !== 'standby';
    const targetPlugY = isPlugged ? 0 : UNPLUGGED_OFFSET_Y;
    if (current.reducedMotion) {
      plugOffsetY = targetPlugY;
      plugVelY = 0;
    } else {
      const plugStep = stepSpring(plugOffsetY, plugVelY, targetPlugY, 220, 24, dt);
      plugOffsetY = plugStep.value;
      plugVelY = plugStep.velocity;
      if (!plugStep.settled) {
        springsActive = true;
        needsRender = true;
      }
    }
    usbPlugGroup.position.y = plugOffsetY;
    // Keep live tilt-reactive optical glass mounted; transition uActive smoothly between standby (0) and active (1)
    const glassMat = glassMesh.material as THREE.ShaderMaterial;
    const uActive = glassMat.uniforms?.uActive;
    if (uActive) {
      const targetActive = isPlugged ? 1 : 0;
      if (current.reducedMotion) {
        uActive.value = targetActive;
      } else if (Math.abs(uActive.value - targetActive) > 0.004) {
        uActive.value += (targetActive - uActive.value) * Math.min(1, dt * 8);
        springsActive = true;
        needsRender = true;
      } else {
        uActive.value = targetActive;
      }
    }
    glassMesh.visible = true;
    const isPlugVisible = isPlugged || plugOffsetY > UNPLUGGED_OFFSET_Y + 0.04;
    usbPlugGroup.visible = isPlugVisible;
    cableMesh.visible = isPlugVisible;
    if (isPlugVisible) {
      syncCableToPose();
    }

    const needsStandbyPulse =
      current.powerState === 'standby' && !current.reducedMotion;
    const isBooting = current.powerState === 'booting' && !current.reducedMotion;
    const isSleepCollapsing =
      current.powerState === 'standby' &&
      !current.reducedMotion &&
      sleepCollapseStartMs > 0;

    if (isSleepCollapsing) {
      const collapseP = (now - sleepCollapseStartMs) / SLEEP_COLLAPSE_MS;
      if (collapseP < 1) {
        renderConsolePowerOff(screenCtx, collapseP);
        screenTexture.needsUpdate = true;
        needsRender = true;
        renderer.render(scene, camera);
        needsRender = false;
        scheduleFrame();
        return;
      }
      sleepCollapseStartMs = 0;
      redrawOled(0.5);
      renderer.render(scene, camera);
      needsRender = false;
      scheduleFrame();
      return;
    }

    if (springsActive || isDragging) {
      if (
        isBooting &&
        lastRenderedBoot !== current.bootProgress &&
        now - lastBootDrawMs >= BOOT_OLED_FRAME_MS
      ) {
        lastBootDrawMs = now;
        redrawOled();
      }
      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }
      scheduleFrame();
      return;
    }

    if (needsStandbyPulse || isBooting) {
      const intervalMs = needsStandbyPulse ? STANDBY_OLED_MS : BOOT_OLED_FRAME_MS;
      if (now - lastThrottledRenderMs >= intervalMs) {
        lastThrottledRenderMs = now;
        // Standby OLED glass is completely static unpowered obsidian — never re-upload 3MB canvas texture!
        if (isBooting && lastRenderedBoot !== current.bootProgress) {
          lastBootDrawMs = now;
          redrawOled();
        }
        renderer.render(scene, camera);
        needsRender = false;
      } else if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }
      scheduleFrame();
      return;
    }

    if (needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
  };

  const updateCanvasSize = (): void => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width <= 0 || height <= 0) return;

    const aspect = width / height;
    const { zCam, camY } = computeCameraPlacement(aspect);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    camera.position.set(0, camY, zCam);
    camera.lookAt(0, camY, 0);
    camera.updateProjectionMatrix();

    consoleGroup.rotation.set(pitch, yaw, roll);
    syncCableToPose();
    needsRender = true;
    if (isVisible && !isPageHidden) {
      renderer.render(scene, camera);
      needsRender = false;
      scheduleFrame();
    }
  };

  const initialProps = getProps();
  applyConsoleThemeMaterials(
    materials,
    initialProps.theme,
    initialProps.powerState,
    initialProps.bootProgress,
  );
  redrawOled(0.5);
  updateCanvasSize();

  const updateScreenHover = (hit: HitResult | null): void => {
    const prevHoveredAction = hoveredActionId;
    const prevHoveredClear = hoveredClearProject;
    const current = getProps();

    hoveredTarget = hit?.key ?? null;
    if (hit?.key === 'screen' && hit.uv && current.powerState === 'active') {
      const screenHit = hitTestScreenUv(
        hit.uv.x,
        hit.uv.y,
        Boolean(current.projectTitle?.trim()),
        current.selectedIndex,
      );
      hoveredActionId = screenHit?.type === 'row' ? screenHit.actionId : null;
      hoveredClearProject = screenHit?.type === 'clear-project';
    } else {
      hoveredActionId = null;
      hoveredClearProject = false;
    }

    if (
      prevHoveredAction !== hoveredActionId ||
      prevHoveredClear !== hoveredClearProject
    ) {
      redrawOled();
      wakeLoop();
    }
    syncCursor();
  };

  const handlePointerDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (activePointerId !== null) return;

    activePointerId = event.pointerId;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    pointerLastX = event.clientX;
    pointerLastY = event.clientY;
    maxTravelPx = 0;
    isDragging = false;
    isCaptured = false;

    if (event.pointerType === 'touch') {
      hoverParallaxX = 0;
      hoverParallaxY = 0;
    }

    const hit = raycastAtClientPoint(event.clientX, event.clientY);
    pointerDownHit = hit;
    updateScreenHover(event.pointerType === 'touch' ? null : hit);

    if (hit && isPressableControl(hit.key)) {
      pressedControl = hit.key;
      wakeLoop();
    } else {
      pressedControl = null;
    }

    if (event.pointerType === 'mouse') {
      try {
        canvas.setPointerCapture(event.pointerId);
        isCaptured = true;
      } catch {
        isCaptured = false;
      }
    }
  };

  const handlePointerMove = (event: PointerEvent): void => {
    if (activePointerId === event.pointerId) {
      const totalDx = event.clientX - pointerStartX;
      const totalDy = event.clientY - pointerStartY;
      const totalTravel = Math.hypot(totalDx, totalDy);
      maxTravelPx = Math.max(maxTravelPx, totalTravel);

      const dx = event.clientX - pointerLastX;
      const dy = event.clientY - pointerLastY;
      pointerLastX = event.clientX;
      pointerLastY = event.clientY;

      const isTouch = event.pointerType === 'touch';
      // On touch screens, require horizontal intent before locking drag so vertical page scrolling works smoothly
      const dragThreshold = isTouch ? 12 : DRAG_THRESHOLD_PX;
      const wantsDrag =
        !isDragging &&
        maxTravelPx >= dragThreshold &&
        (!isTouch || Math.abs(totalDx) > Math.abs(totalDy) * 1.15);

      if (wantsDrag) {
        isDragging = true;
        pressedControl = null;
        if (!isCaptured) {
          try {
            canvas.setPointerCapture(event.pointerId);
            isCaptured = true;
          } catch {
            isCaptured = false;
          }
        }
        const isStandby = getProps().powerState === 'standby';
        const baseYaw = isStandby ? STANDBY_YAW : 0;
        const basePitch = isStandby ? STANDBY_PITCH : 0;
        dragYawOffset = clampDragYawOffset(yaw - baseYaw, baseYaw);
        dragPitchOffset = clamp(pitch - basePitch, -PITCH_MAX - basePitch, PITCH_MAX - basePitch);
        updateScreenHover(null);
      }

      if (isDragging) {
        const rect = canvas.getBoundingClientRect();
        const scale = Math.max(240, Math.min(rect.width, rect.height));
        const isStandby = getProps().powerState === 'standby';
        const baseYaw = isStandby ? STANDBY_YAW : 0;
        const basePitch = isStandby ? STANDBY_PITCH : 0;
        dragYawOffset = clampDragYawOffset(
          dragYawOffset + (dx / scale) * 1.9,
          baseYaw,
        );
        dragPitchOffset = clamp(
          dragPitchOffset + (dy / scale) * 1.45,
          -PITCH_MAX - basePitch,
          PITCH_MAX - basePitch,
        );
        syncCursor();
        wakeLoop();
      }
      return;
    }

    if (event.pointerType === 'touch') return;

    pendingHoverX = event.clientX;
    pendingHoverY = event.clientY;
    if (hoverRafId === 0) {
      hoverRafId = window.requestAnimationFrame(() => {
        hoverRafId = 0;
        if (isDragging) return;
        updateHoverParallaxFromPointer(pendingHoverX, pendingHoverY);
        updateScreenHover(raycastAtClientPoint(pendingHoverX, pendingHoverY));
        if (!getProps().reducedMotion) {
          wakeLoop();
        }
      });
    }
  };

  const releasePointerState = (pointerId: number): void => {
    if (isCaptured) {
      try {
        if (canvas.hasPointerCapture(pointerId)) {
          canvas.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore already-released pointer captures
      }
    }
    activePointerId = null;
    isDragging = false;
    isCaptured = false;
    pressedControl = null;
    pointerDownHit = null;
    syncCursor();
    wakeLoop();
  };

  const handlePointerUp = (event: PointerEvent): void => {
    if (activePointerId !== event.pointerId) return;

    const hit = raycastAtClientPoint(event.clientX, event.clientY) ?? pointerDownHit;
    const isTouch = event.pointerType === 'touch';
    const hitTolerance = isTouch
      ? 16
      : hit &&
          (hit.key === 'side-wheel' ||
            hit.key === 'side-top' ||
            hit.key === 'side-bottom' ||
            hit.key === 'dial')
        ? 14
        : DRAG_THRESHOLD_PX;
    const wasClick = !isDragging && maxTravelPx < hitTolerance;

    if (event.pointerType === 'touch') {
      hoverParallaxX = 0;
      hoverParallaxY = 0;
    } else {
      updateHoverParallaxFromPointer(event.clientX, event.clientY);
    }

    releasePointerState(event.pointerId);
    if (event.pointerType !== 'touch') {
      updateScreenHover(hit);
    }

    if (wasClick && hit) {
      dispatchConsoleClick(
        hit,
        getProps(),
        triggerButtonPress,
        triggerSidePress,
        spinSideWheel,
      );
    }
  };

  const handlePointerCancel = (event: PointerEvent): void => {
    if (activePointerId !== event.pointerId) return;
    hoverParallaxX = 0;
    hoverParallaxY = 0;
    releasePointerState(event.pointerId);
  };

  const handlePointerLeave = (): void => {
    if (hoverRafId !== 0) {
      window.cancelAnimationFrame(hoverRafId);
      hoverRafId = 0;
    }
    if (isDragging) return;
    hoverParallaxX = 0;
    hoverParallaxY = 0;
    updateScreenHover(null);
    wakeLoop();
  };

  const handleContextLost = (event: Event): void => {
    event.preventDefault();
    cancelFrame();
    getProps().onContextLost();
  };

  const handleVisibilityChange = (): void => {
    isPageHidden = document.hidden;
    if (isPageHidden) {
      cancelFrame();
    } else if (isVisible) {
      wakeLoop();
    }
  };

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerCancel);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  let resizeObserver: ResizeObserver | undefined;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => updateCanvasSize());
    resizeObserver.observe(container);
  }

  let intersectionObserver: IntersectionObserver | undefined;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          wakeLoop();
        } else {
          cancelFrame();
        }
      },
      { rootMargin: '80px' },
    );
    intersectionObserver.observe(container);
  }

  // Re-render OLED once webfonts finish loading so custom display/mono typography snaps sharply
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (isDisposed) return;
      const current = getProps();
      redrawOled(current.reducedMotion ? 0.5 : (performance.now() % 2400) / 2400);
      if (isVisible && !isPageHidden) {
        wakeLoop();
      }
    });
  }

  const api: SceneApi = {
    syncThemeAndLed: () => {
      const current = getProps();
      applyConsoleThemeMaterials(
        materials,
        current.theme,
        current.powerState,
        current.bootProgress,
      );
      redrawOled(current.reducedMotion ? 0.5 : (performance.now() % 2400) / 2400);
      wakeLoop();
    },
    redrawScreen: () => {
      const current = getProps();
      if (current.powerState !== 'active') {
        hoveredActionId = null;
        hoveredClearProject = false;
        syncCursor();
      }
      applyConsoleThemeMaterials(
        materials,
        current.theme,
        current.powerState,
        current.bootProgress,
      );

      const now = performance.now();
      const prevPower = lastPowerState;
      lastPowerState = current.powerState;

      if (prevPower === 'standby' && current.powerState === 'booting' && !current.reducedMotion) {
        sleepCollapseStartMs = 0;
        bodyKickY = 0.032;
        bodyKickVelY = 0.42;
      } else if (prevPower !== 'standby' && current.powerState === 'standby') {
        if (!current.reducedMotion) {
          sleepCollapseStartMs = now;
          bodyKickY = -0.022;
          bodyKickVelY = -0.18;
          renderConsolePowerOff(screenCtx, 0);
          screenTexture.needsUpdate = true;
          needsRender = true;
          wakeLoop();
          return;
        }
        sleepCollapseStartMs = 0;
      } else if (current.powerState === 'active') {
        sleepCollapseStartMs = 0;
      }

      if (
        sleepCollapseStartMs > 0 &&
        current.powerState === 'standby' &&
        !current.reducedMotion
      ) {
        wakeLoop();
        return;
      }

      const isContinuousBoot =
        current.powerState === 'booting' &&
        !current.reducedMotion &&
        current.bootProgress > 0 &&
        current.bootProgress < 1;

      if (!isContinuousBoot || now - lastBootDrawMs >= BOOT_OLED_FRAME_MS) {
        lastBootDrawMs = now;
        redrawOled(current.reducedMotion ? 0.5 : (now % 2400) / 2400);
      }
      wakeLoop();
    },
    nudgeDial: (deltaRadians: number) => {
      targetDialAngle += deltaRadians;
      wakeLoop();
    },
  };

  const dispose = (): void => {
    isDisposed = true;
    cancelFrame();
    if (envInitRaf !== 0) {
      window.cancelAnimationFrame(envInitRaf);
      envInitRaf = 0;
    }
    if (hoverRafId !== 0) {
      window.cancelAnimationFrame(hoverRafId);
      hoverRafId = 0;
    }
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();

    canvas.removeEventListener('pointerdown', handlePointerDown);
    canvas.removeEventListener('pointermove', handlePointerMove);
    canvas.removeEventListener('pointerup', handlePointerUp);
    canvas.removeEventListener('pointercancel', handlePointerCancel);
    canvas.removeEventListener('pointerleave', handlePointerLeave);
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    document.removeEventListener('visibilitychange', handleVisibilityChange);

    cableMesh.geometry.dispose();
    for (const item of disposables) {
      item.dispose();
    }
    scene.environment = null;
    envRT?.dispose();
    renderer.dispose();
  };

  return { api, dispose };
}
