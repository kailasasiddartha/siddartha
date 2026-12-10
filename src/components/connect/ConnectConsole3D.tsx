import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CONSOLE_ACTIONS,
  CONNECT_TOPICS,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  hitTestScreenUv,
  renderConsoleScreen,
  type ConnectTopic,
  type ConsoleActionId,
  type ConsolePowerState,
} from './connectConsoleModel';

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
  onTriggerAction: (actionId: ConsoleActionId) => void;
  onClearProjectHint: () => void;
  onContextLost: () => void;
}

type PressableControlKey =
  | 'power'
  | 'dpad-up'
  | 'dpad-down'
  | 'dpad-left'
  | 'dpad-right'
  | 'dpad-ok'
  | 'dial';

type InteractiveTargetKey = PressableControlKey | 'screen' | 'body';

interface ControlMotionState {
  target: THREE.Object3D;
  restZ: number;
  offsetZ: number;
  velZ: number;
}

interface ConsoleMaterials {
  chassis: THREE.MeshPhysicalMaterial;
  bezel: THREE.MeshStandardMaterial;
  recess: THREE.MeshStandardMaterial;
  button: THREE.MeshStandardMaterial;
  okButton: THREE.MeshStandardMaterial;
  dial: THREE.MeshStandardMaterial;
  dialCap: THREE.MeshStandardMaterial;
  dialNotch: THREE.MeshStandardMaterial;
  led: THREE.MeshStandardMaterial;
  screen: THREE.MeshBasicMaterial;
  glass: THREE.MeshPhysicalMaterial;
  detail: THREE.MeshStandardMaterial;
  cableCollar: THREE.MeshStandardMaterial;
  cable: THREE.MeshStandardMaterial;
}

interface HardwareRig {
  consoleGroup: THREE.Group;
  dialGroup: THREE.Group;
  cableMesh: THREE.Mesh;
  interactiveMeshes: Map<THREE.Object3D, InteractiveTargetKey>;
  raycastTargets: THREE.Object3D[];
  controlMotion: Record<PressableControlKey, ControlMotionState>;
}

interface SceneApi {
  syncThemeAndLed: () => void;
  redrawScreen: () => void;
  nudgeDial: (deltaRadians: number) => void;
}

interface ThemePalette {
  chassis: string;
  bezel: string;
  recess: string;
  button: string;
  okButton: string;
  dial: string;
  dialCap: string;
  detail: string;
  cableCollar: string;
  cable: string;
}

const THEME_PALETTES: Record<'light' | 'dark', ThemePalette> = {
  light: {
    chassis: '#ECEEF2',
    bezel: '#1E2430',
    recess: '#D7DCE4',
    button: '#262D3B',
    okButton: '#333C4F',
    dial: '#262D3B',
    dialCap: '#1E2430',
    detail: '#1E2430',
    cableCollar: '#2B3342',
    cable: '#475569',
  },
  dark: {
    chassis: '#1A1C23',
    bezel: '#0D0F14',
    recess: '#111319',
    button: '#282D39',
    okButton: '#343B4B',
    dial: '#282D39',
    dialCap: '#1B1F28',
    detail: '#0B0D12',
    cableCollar: '#262A35',
    cable: '#2E3442',
  },
};

const DRAG_THRESHOLD_PX = 6;
const YAW_MAX = 0.73; // ±42°
const PITCH_MAX = 0.45; // ±26°
const HOVER_PARALLAX_RAD = THREE.MathUtils.degToRad(6);
const STANDBY_YAW = -0.16;
const STANDBY_ROLL = 0.08;
const CAMERA_FOV_DEG = 34;
const CABLE_BOTTOM_ANCHOR_Y = -2.3;
const THROTTLED_FRAME_MS = 1000 / 24;
const DIAL_STEP_RAD = Math.PI / 4;

const SCREEN_CENTER_Y = 0.36;
const DPAD_CENTER_X = -0.6;
const DPAD_CENTER_Y = -0.71;
const DIAL_CENTER_X = 0.62;
const DIAL_CENTER_Y = -0.74;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeActionIndex(index: number): number {
  const len = CONSOLE_ACTIONS.length;
  return ((index % len) + len) % len;
}

function stepSpring(
  current: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): { value: number; velocity: number; settled: boolean } {
  const diff = target - current;
  if (Math.abs(diff) < 0.0005 && Math.abs(velocity) < 0.001) {
    return { value: target, velocity: 0, settled: true };
  }
  const accel = diff * stiffness - velocity * damping;
  const nextVel = velocity + accel * dt;
  const nextVal = current + nextVel * dt;
  if (Math.abs(target - nextVal) < 0.0004 && Math.abs(nextVel) < 0.001) {
    return { value: target, velocity: 0, settled: true };
  }
  return { value: nextVal, velocity: nextVel, settled: false };
}

function computeCameraPlacement(aspect: number): { zCam: number; camY: number } {
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG / 2));
  const requiredZForHeight = 1.95 / tanHalfFov;
  const safeAspect = aspect > 0.1 ? aspect : 1;
  const requiredZForWidth = 1.58 / (tanHalfFov * safeAspect);
  const zCam = Math.max(requiredZForHeight, requiredZForWidth);
  const halfVisibleHeight = zCam * tanHalfFov;
  const camY = -2.22 + halfVisibleHeight;
  return { zCam, camY };
}

function createRoundedRectLipGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  innerW: number,
  innerH: number,
  innerR: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const hw = outerW / 2;
  const hh = outerH / 2;
  const rOut = Math.min(outerR, hw, hh);
  const outer = new THREE.Shape();
  outer.moveTo(-hw + rOut, -hh);
  outer.lineTo(hw - rOut, -hh);
  outer.quadraticCurveTo(hw, -hh, hw, -hh + rOut);
  outer.lineTo(hw, hh - rOut);
  outer.quadraticCurveTo(hw, hh, hw - rOut, hh);
  outer.lineTo(-hw + rOut, hh);
  outer.quadraticCurveTo(-hw, hh, -hw, hh - rOut);
  outer.lineTo(-hw, -hh + rOut);
  outer.quadraticCurveTo(-hw, -hh, -hw + rOut, -hh);

  const ihw = innerW / 2;
  const ihh = innerH / 2;
  const rIn = Math.min(innerR, ihw, ihh);
  const hole = new THREE.Path();
  // Clockwise inner cutout matching CCW outer boundary
  hole.moveTo(-ihw + rIn, -ihh);
  hole.lineTo(-ihw, -ihh + rIn);
  hole.lineTo(-ihw, ihh - rIn);
  hole.quadraticCurveTo(-ihw, ihh, -ihw + rIn, ihh);
  hole.lineTo(ihw - rIn, ihh);
  hole.quadraticCurveTo(ihw, ihh, ihw, ihh - rIn);
  hole.lineTo(ihw, -ihh + rIn);
  hole.quadraticCurveTo(ihw, -ihh, ihw - rIn, -ihh);
  hole.lineTo(-ihw + rIn, -ihh);
  outer.holes.push(hole);

  return new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10,
  });
}

function createConsoleMaterials(): ConsoleMaterials {
  return {
    chassis: new THREE.MeshPhysicalMaterial({
      color: '#1A1C23',
      roughness: 0.4,
      metalness: 0.12,
      clearcoat: 0.16,
      clearcoatRoughness: 0.42,
    }),
    bezel: new THREE.MeshStandardMaterial({
      color: '#0D0F14',
      roughness: 0.36,
      metalness: 0.14,
    }),
    recess: new THREE.MeshStandardMaterial({
      color: '#111319',
      roughness: 0.65,
      metalness: 0.05,
    }),
    button: new THREE.MeshStandardMaterial({
      color: '#282D39',
      roughness: 0.44,
      metalness: 0.1,
    }),
    okButton: new THREE.MeshStandardMaterial({
      color: '#343B4B',
      roughness: 0.38,
      metalness: 0.16,
    }),
    dial: new THREE.MeshStandardMaterial({
      color: '#282D39',
      roughness: 0.36,
      metalness: 0.22,
    }),
    dialCap: new THREE.MeshStandardMaterial({
      color: '#1B1F28',
      roughness: 0.48,
      metalness: 0.14,
    }),
    dialNotch: new THREE.MeshStandardMaterial({
      color: '#60A5FA',
      emissive: '#3B82F6',
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.1,
    }),
    led: new THREE.MeshStandardMaterial({
      color: '#1E293B',
      emissive: '#334155',
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.05,
    }),
    screen: new THREE.MeshBasicMaterial({
      toneMapped: false,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#DCE8FF',
      transparent: true,
      opacity: 0.12,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
      depthWrite: false,
    }),
    detail: new THREE.MeshStandardMaterial({
      color: '#0B0D12',
      roughness: 0.72,
      metalness: 0.05,
    }),
    cableCollar: new THREE.MeshStandardMaterial({
      color: '#262A35',
      roughness: 0.48,
      metalness: 0.14,
    }),
    cable: new THREE.MeshStandardMaterial({
      color: '#2E3442',
      roughness: 0.62,
      metalness: 0.06,
    }),
  };
}

function applyConsoleThemeMaterials(
  materials: ConsoleMaterials,
  theme: 'light' | 'dark',
  powerState: ConsolePowerState,
  bootProgress: number,
): void {
  const palette = THEME_PALETTES[theme];
  materials.chassis.color.set(palette.chassis);
  materials.bezel.color.set(palette.bezel);
  materials.recess.color.set(palette.recess);
  materials.button.color.set(palette.button);
  materials.okButton.color.set(palette.okButton);
  materials.dial.color.set(palette.dial);
  materials.dialCap.color.set(palette.dialCap);
  materials.detail.color.set(palette.detail);
  materials.cableCollar.color.set(palette.cableCollar);
  materials.cable.color.set(palette.cable);

  if (powerState === 'standby') {
    materials.led.color.set(theme === 'light' ? '#475569' : '#1E293B');
    materials.led.emissive.set('#334155');
    materials.led.emissiveIntensity = 0.16;
    materials.dialNotch.color.set('#64748B');
    materials.dialNotch.emissive.set('#000000');
    materials.dialNotch.emissiveIntensity = 0;
  } else if (powerState === 'booting') {
    materials.led.color.set('#34D399');
    materials.led.emissive.set('#34D399');
    materials.led.emissiveIntensity = 0.55 + 1.35 * clamp(bootProgress, 0, 1);
    materials.dialNotch.color.set('#60A5FA');
    materials.dialNotch.emissive.set('#3B82F6');
    materials.dialNotch.emissiveIntensity = 0.35;
  } else {
    materials.led.color.set('#34D399');
    materials.led.emissive.set('#34D399');
    materials.led.emissiveIntensity = 1.85;
    materials.dialNotch.color.set('#34D399');
    materials.dialNotch.emissive.set('#34D399');
    materials.dialNotch.emissiveIntensity = 0.45;
  }
}

function addStudioLights(scene: THREE.Scene): void {
  const hemiLight = new THREE.HemisphereLight('#F8FAFC', '#1E293B', 0.45);
  const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.35);
  keyLight.position.set(3.2, 4.5, 5.2);
  const rimLight = new THREE.DirectionalLight('#93C5FD', 0.95);
  rimLight.position.set(-3.8, 2.0, -3.2);
  const fillLight = new THREE.DirectionalLight('#CBD5E1', 0.42);
  fillLight.position.set(0.8, -3.2, 3.0);
  scene.add(hemiLight, keyLight, rimLight, fillLight);
}

function updateCableTubeGeometry(
  cableMesh: THREE.Mesh,
  consoleGroup: THREE.Group,
): void {
  consoleGroup.updateMatrixWorld(true);
  const start = new THREE.Vector3(0, -1.43, 0).applyMatrix4(consoleGroup.matrixWorld);
  const tangentTop = new THREE.Vector3(0, -1.68, 0).applyMatrix4(
    consoleGroup.matrixWorld,
  );
  const mid = new THREE.Vector3(tangentTop.x * 0.45, -1.97, tangentTop.z * 0.45);
  const approach = new THREE.Vector3(0, -2.14, 0);
  const end = new THREE.Vector3(0, CABLE_BOTTOM_ANCHOR_Y, 0);

  const curve = new THREE.CatmullRomCurve3([start, tangentTop, mid, approach, end]);
  const nextGeometry = new THREE.TubeGeometry(curve, 20, 0.034, 12, false);
  const prevGeometry = cableMesh.geometry;
  cableMesh.geometry = nextGeometry;
  prevGeometry.dispose();
}

function buildConsoleHardwareRig(
  scene: THREE.Scene,
  materials: ConsoleMaterials,
  track: <T extends { dispose(): void }>(item: T) => T,
): HardwareRig {
  const consoleGroup = new THREE.Group();
  scene.add(consoleGroup);

  const interactiveMeshes = new Map<THREE.Object3D, InteractiveTargetKey>();
  const raycastTargets: THREE.Object3D[] = [];
  const registerInteractive = (
    mesh: THREE.Object3D,
    key: InteractiveTargetKey,
  ): void => {
    interactiveMeshes.set(mesh, key);
    raycastTargets.push(mesh);
  };

  // Main chassis (2.44 x 2.66 x 0.34) + subtle rear panel seam
  const chassisGeom = track(new RoundedBoxGeometry(2.44, 2.66, 0.34, 5, 0.14));
  const chassisMesh = new THREE.Mesh(chassisGeom, materials.chassis);
  consoleGroup.add(chassisMesh);
  registerInteractive(chassisMesh, 'body');

  const rearSeamGeom = track(new RoundedBoxGeometry(1.72, 1.12, 0.012, 2, 0.06));
  const rearSeamMesh = new THREE.Mesh(rearSeamGeom, materials.recess);
  rearSeamMesh.position.set(0, -0.22, -0.171);
  consoleGroup.add(rearSeamMesh);

  // Upper-half recessed bezel + OLED screen + protective specular glass
  const bezelGeom = track(new RoundedBoxGeometry(2.04, 1.46, 0.05, 3, 0.06));
  const bezelMesh = new THREE.Mesh(bezelGeom, materials.bezel);
  bezelMesh.position.set(0, SCREEN_CENTER_Y, 0.16);
  consoleGroup.add(bezelMesh);
  registerInteractive(bezelMesh, 'body');

  const bezelLipGeom = track(
    createRoundedRectLipGeometry(2.0, 1.43, 0.052, 1.86, 1.39, 0.024, 0.014),
  );
  const bezelLipMesh = new THREE.Mesh(bezelLipGeom, materials.bezel);
  bezelLipMesh.position.set(0, SCREEN_CENTER_Y, 0.184);
  consoleGroup.add(bezelLipMesh);

  const screenGeom = track(new THREE.PlaneGeometry(1.88, 1.41));
  const screenMesh = new THREE.Mesh(screenGeom, materials.screen);
  screenMesh.position.set(0, SCREEN_CENTER_Y, 0.187);
  consoleGroup.add(screenMesh);
  registerInteractive(screenMesh, 'screen');

  const glassGeom = track(new THREE.PlaneGeometry(1.88, 1.41));
  const glassMesh = new THREE.Mesh(glassGeom, materials.glass);
  glassMesh.position.set(0, SCREEN_CENTER_Y, 0.194);
  consoleGroup.add(glassMesh);

  // Top-left vent slots (2 capsule slats above screen)
  const ventGeom = track(new THREE.CapsuleGeometry(0.009, 0.24, 4, 8));
  [-0.78, -0.44].forEach((ventX) => {
    const ventMesh = new THREE.Mesh(ventGeom, materials.detail);
    ventMesh.rotation.z = Math.PI / 2;
    ventMesh.position.set(ventX, 1.14, 0.167);
    consoleGroup.add(ventMesh);
  });

  // Lower-left D-Pad + OK center + 4x3 perforated speaker grille dots
  const dpadWellGeom = track(new THREE.CylinderGeometry(0.3, 0.31, 0.014, 32));
  const dpadWell = new THREE.Mesh(dpadWellGeom, materials.recess);
  dpadWell.rotation.x = Math.PI / 2;
  dpadWell.position.set(DPAD_CENTER_X, DPAD_CENTER_Y, 0.166);
  consoleGroup.add(dpadWell);

  const dpadArmGeom = track(new RoundedBoxGeometry(0.15, 0.15, 0.06, 3, 0.028));
  const dpadPipGeom = track(new RoundedBoxGeometry(0.044, 0.014, 0.008, 1, 0.004));
  const dpadSpecs: Array<{
    key: 'dpad-up' | 'dpad-down' | 'dpad-left' | 'dpad-right';
    x: number;
    y: number;
    pipRotZ: number;
    pipX: number;
    pipY: number;
  }> = [
    { key: 'dpad-up', x: DPAD_CENTER_X, y: DPAD_CENTER_Y + 0.155, pipRotZ: 0, pipX: 0, pipY: 0.024 },
    { key: 'dpad-down', x: DPAD_CENTER_X, y: DPAD_CENTER_Y - 0.155, pipRotZ: 0, pipX: 0, pipY: -0.024 },
    { key: 'dpad-left', x: DPAD_CENTER_X - 0.155, y: DPAD_CENTER_Y, pipRotZ: Math.PI / 2, pipX: -0.024, pipY: 0 },
    { key: 'dpad-right', x: DPAD_CENTER_X + 0.155, y: DPAD_CENTER_Y, pipRotZ: Math.PI / 2, pipX: 0.024, pipY: 0 },
  ];

  const controlMotion = {} as Record<PressableControlKey, ControlMotionState>;
  dpadSpecs.forEach((spec) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(spec.x, spec.y, 0.18);
    const armMesh = new THREE.Mesh(dpadArmGeom, materials.button);
    const pipMesh = new THREE.Mesh(dpadPipGeom, materials.okButton);
    pipMesh.rotation.z = spec.pipRotZ;
    pipMesh.position.set(spec.pipX, spec.pipY, 0.031);
    armGroup.add(armMesh, pipMesh);
    consoleGroup.add(armGroup);

    registerInteractive(armMesh, spec.key);
    registerInteractive(pipMesh, spec.key);
    controlMotion[spec.key] = { target: armGroup, restZ: 0.18, offsetZ: 0, velZ: 0 };
  });

  const okGeom = track(new THREE.CylinderGeometry(0.072, 0.076, 0.066, 24));
  const okMesh = new THREE.Mesh(okGeom, materials.okButton);
  okMesh.rotation.x = Math.PI / 2;
  okMesh.position.set(DPAD_CENTER_X, DPAD_CENTER_Y, 0.183);
  consoleGroup.add(okMesh);
  registerInteractive(okMesh, 'dpad-ok');
  controlMotion['dpad-ok'] = { target: okMesh, restZ: 0.183, offsetZ: 0, velZ: 0 };

  const speakerDotGeom = track(new THREE.CylinderGeometry(0.017, 0.017, 0.01, 12));
  const speakerDots = new THREE.InstancedMesh(speakerDotGeom, materials.detail, 12);
  const dummy = new THREE.Object3D();
  let dotIdx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      dummy.position.set(
        DPAD_CENTER_X + (col - 1.5) * 0.09,
        -1.07 + (1 - row) * 0.055,
        0.168,
      );
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      speakerDots.setMatrixAt(dotIdx++, dummy.matrix);
    }
  }
  speakerDots.instanceMatrix.needsUpdate = true;
  consoleGroup.add(speakerDots);

  // Lower-center Power pill + Status LED
  const ledCollarGeom = track(new THREE.TorusGeometry(0.042, 0.009, 10, 24));
  const ledCollar = new THREE.Mesh(ledCollarGeom, materials.recess);
  ledCollar.position.set(0, -0.59, 0.171);
  consoleGroup.add(ledCollar);

  const ledSphereGeom = track(new THREE.SphereGeometry(0.036, 16, 16));
  const ledMesh = new THREE.Mesh(ledSphereGeom, materials.led);
  ledMesh.position.set(0, -0.59, 0.173);
  consoleGroup.add(ledMesh);

  const powerWellGeom = track(new RoundedBoxGeometry(0.35, 0.17, 0.02, 3, 0.055));
  const powerWell = new THREE.Mesh(powerWellGeom, materials.recess);
  powerWell.position.set(0, -0.79, 0.165);
  consoleGroup.add(powerWell);

  const powerGroup = new THREE.Group();
  powerGroup.position.set(0, -0.79, 0.18);
  const powerPillGeom = track(new RoundedBoxGeometry(0.3, 0.13, 0.055, 3, 0.045));
  const powerPillMesh = new THREE.Mesh(powerPillGeom, materials.button);
  const powerIconArcGeom = track(
    new THREE.TorusGeometry(0.025, 0.006, 8, 20, Math.PI * 1.55),
  );
  const powerIconArc = new THREE.Mesh(powerIconArcGeom, materials.okButton);
  powerIconArc.rotation.z = Math.PI * 0.72;
  powerIconArc.position.set(0, 0, 0.029);
  const powerIconStemGeom = track(new THREE.BoxGeometry(0.011, 0.028, 0.006));
  const powerIconStem = new THREE.Mesh(powerIconStemGeom, materials.okButton);
  powerIconStem.position.set(0, 0.014, 0.029);
  powerGroup.add(powerPillMesh, powerIconArc, powerIconStem);
  consoleGroup.add(powerGroup);
  registerInteractive(powerPillMesh, 'power');
  registerInteractive(powerIconArc, 'power');
  registerInteractive(powerIconStem, 'power');
  controlMotion.power = { target: powerGroup, restZ: 0.18, offsetZ: 0, velZ: 0 };

  // Lower-right Face-Mounted Rotary Dial
  const dialRingGeom = track(new THREE.TorusGeometry(0.285, 0.014, 10, 48));
  const dialRing = new THREE.Mesh(dialRingGeom, materials.recess);
  dialRing.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.168);
  consoleGroup.add(dialRing);

  const dialGroup = new THREE.Group();
  dialGroup.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.172);
  consoleGroup.add(dialGroup);

  const dialBodyGeom = track(new THREE.CylinderGeometry(0.24, 0.255, 0.085, 36));
  const dialBodyMesh = new THREE.Mesh(dialBodyGeom, materials.dial);
  dialBodyMesh.rotation.x = Math.PI / 2;
  dialBodyMesh.position.z = 0.03;

  const dialCapGeom = track(new THREE.CylinderGeometry(0.185, 0.185, 0.016, 32));
  const dialCapMesh = new THREE.Mesh(dialCapGeom, materials.dialCap);
  dialCapMesh.rotation.x = Math.PI / 2;
  dialCapMesh.position.z = 0.068;

  const dialKnurlGeom = track(new THREE.BoxGeometry(0.02, 0.02, 0.07));
  const dialKnurlCount = 24;
  const dialKnurls = new THREE.InstancedMesh(
    dialKnurlGeom,
    materials.dial,
    dialKnurlCount,
  );
  for (let i = 0; i < dialKnurlCount; i++) {
    const angle = (i / dialKnurlCount) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 0.246, Math.sin(angle) * 0.246, 0.028);
    dummy.rotation.set(0, 0, angle);
    dummy.updateMatrix();
    dialKnurls.setMatrixAt(i, dummy.matrix);
  }
  dialKnurls.instanceMatrix.needsUpdate = true;

  const dialNotchGeom = track(new RoundedBoxGeometry(0.038, 0.095, 0.018, 2, 0.014));
  const dialNotchMesh = new THREE.Mesh(dialNotchGeom, materials.dialNotch);
  dialNotchMesh.position.set(0, 0.115, 0.075);

  dialGroup.add(dialBodyMesh, dialCapMesh, dialKnurls, dialNotchMesh);
  registerInteractive(dialBodyMesh, 'dial');
  registerInteractive(dialCapMesh, 'dial');
  registerInteractive(dialNotchMesh, 'dial');
  controlMotion.dial = { target: dialGroup, restZ: 0.172, offsetZ: 0, velZ: 0 };

  // Bottom USB-C collar + dangling world-space TubeGeometry cable
  const usbCollarGeom = track(new RoundedBoxGeometry(0.32, 0.09, 0.16, 3, 0.03));
  const usbCollarMesh = new THREE.Mesh(usbCollarGeom, materials.cableCollar);
  usbCollarMesh.position.set(0, -1.36, 0);
  consoleGroup.add(usbCollarMesh);

  const usbBootGeom = track(new THREE.CylinderGeometry(0.044, 0.064, 0.12, 16));
  const usbBootMesh = new THREE.Mesh(usbBootGeom, materials.cableCollar);
  usbBootMesh.position.set(0, -1.44, 0);
  consoleGroup.add(usbBootMesh);

  const initialCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.43, 0),
    new THREE.Vector3(0, -1.86, 0),
    new THREE.Vector3(0, CABLE_BOTTOM_ANCHOR_Y, 0),
  ]);
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(initialCurve, 20, 0.034, 12, false),
    materials.cable,
  );
  scene.add(cableMesh);

  return {
    consoleGroup,
    dialGroup,
    cableMesh,
    interactiveMeshes,
    raycastTargets,
    controlMotion,
  };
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
      propsRef.current.onContextLost();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();

    const env = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(env, 0.04);
    scene.environment = envRT.texture;
    env.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, 1, 0.1, 30);
    addStudioLights(scene);

    // Offscreen 1024x768 OLED CanvasTexture
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = SCREEN_WIDTH;
    screenCanvas.height = SCREEN_HEIGHT;
    const screenCtx = screenCanvas.getContext('2d');
    if (!screenCtx) {
      envRT.dispose();
      renderer.dispose();
      propsRef.current.onContextLost();
      return;
    }

    const screenTexture = track(new THREE.CanvasTexture(screenCanvas));
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    screenTexture.minFilter = THREE.LinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;

    const materials = createConsoleMaterials();
    Object.values(materials).forEach((mat) => track(mat));
    materials.screen.map = screenTexture;

    const {
      consoleGroup,
      dialGroup,
      cableMesh,
      interactiveMeshes,
      raycastTargets,
      controlMotion,
    } = buildConsoleHardwareRig(scene, materials, track);

    // Interaction & animation state
    let yaw = propsRef.current.powerState === 'standby' ? STANDBY_YAW : 0;
    let pitch = 0;
    let roll = propsRef.current.powerState === 'standby' ? STANDBY_ROLL : 0;
    let yawVel = 0;
    let pitchVel = 0;
    let rollVel = 0;

    let dragYawOffset = 0;
    let dragPitchOffset = 0;
    let hoverParallaxX = 0;
    let hoverParallaxY = 0;

    let dialAngle = 0;
    let targetDialAngle = 0;
    let dialVel = 0;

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

    let isVisible = true;
    let isPageHidden = document.hidden;
    let rafId = 0;
    let lastTickMs = 0;
    let lastThrottledRenderMs = 0;
    let lastBootDrawMs = 0;
    let lastRenderedBoot = -1;
    let needsRender = true;
    let lastCablePoseKey = '';

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const redrawOled = (pulsePhase?: number): void => {
      const current = propsRef.current;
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
      });
      screenTexture.needsUpdate = true;
      lastRenderedBoot = current.bootProgress;
    };

    const syncCursor = (): void => {
      if (isDragging) {
        canvas.style.cursor = 'grabbing';
        return;
      }
      if (!hoveredTarget) {
        canvas.style.cursor = 'default';
        return;
      }
      if (hoveredTarget === 'body') {
        canvas.style.cursor =
          propsRef.current.powerState === 'standby' ? 'pointer' : 'grab';
        return;
      }
      if (hoveredTarget === 'screen') {
        if (
          propsRef.current.powerState === 'standby' ||
          (propsRef.current.powerState === 'active' &&
            (hoveredActionId !== null || hoveredClearProject))
        ) {
          canvas.style.cursor = 'pointer';
        } else {
          canvas.style.cursor = 'grab';
        }
        return;
      }
      canvas.style.cursor = 'pointer';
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
    ): { key: InteractiveTargetKey; uv?: THREE.Vector2 } | null => {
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
      const poseKey = `${yaw.toFixed(4)}:${pitch.toFixed(4)}:${roll.toFixed(4)}`;
      if (poseKey !== lastCablePoseKey) {
        lastCablePoseKey = poseKey;
        updateCableTubeGeometry(cableMesh, consoleGroup);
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
      lastTickMs = 0;
      scheduleFrame();
    };

    const triggerButtonPress = (key: PressableControlKey, depth = -0.024): void => {
      const motion = controlMotion[key];
      if (!motion) return;
      if (propsRef.current.reducedMotion) {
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

      const current = propsRef.current;
      const dt =
        lastTickMs > 0
          ? Math.min(0.05, Math.max(0.001, (now - lastTickMs) / 1000))
          : 0.016;
      lastTickMs = now;

      const isStandby = current.powerState === 'standby';
      const baseYaw = isStandby ? STANDBY_YAW : 0;
      const baseRoll = isStandby ? STANDBY_ROLL : 0;

      const targetYaw = isDragging
        ? clamp(baseYaw + dragYawOffset, -YAW_MAX, YAW_MAX)
        : clamp(
            baseYaw + (current.reducedMotion ? 0 : hoverParallaxX),
            -YAW_MAX,
            YAW_MAX,
          );
      const targetPitch = isDragging
        ? clamp(dragPitchOffset, -PITCH_MAX, PITCH_MAX)
        : clamp(current.reducedMotion ? 0 : hoverParallaxY, -PITCH_MAX, PITCH_MAX);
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
        (Object.keys(controlMotion) as PressableControlKey[]).forEach((key) => {
          const motion = controlMotion[key];
          if (motion.offsetZ !== 0) {
            motion.offsetZ = 0;
            motion.velZ = 0;
            motion.target.position.z = motion.restZ;
            needsRender = true;
          }
        });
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

        if (!yawStep.settled || !pitchStep.settled || !rollStep.settled || !dialStep.settled) {
          springsActive = true;
          needsRender = true;
        }

        (Object.keys(controlMotion) as PressableControlKey[]).forEach((key) => {
          const motion = controlMotion[key];
          const holdDepth = pressedControl === key && !isDragging ? -0.015 : 0;
          const btnStep = stepSpring(motion.offsetZ, motion.velZ, holdDepth, 340, 26, dt);
          motion.offsetZ = btnStep.value;
          motion.velZ = btnStep.velocity;
          motion.target.position.z = motion.restZ + motion.offsetZ;
          if (!btnStep.settled) {
            springsActive = true;
            needsRender = true;
          }
        });
      }

      consoleGroup.rotation.set(pitch, yaw, roll);
      dialGroup.rotation.z = dialAngle;
      syncCableToPose();

      const needsStandbyPulse =
        current.powerState === 'standby' && !current.reducedMotion;
      const isBooting = current.powerState === 'booting' && !current.reducedMotion;

      if (springsActive || isDragging) {
        if (needsStandbyPulse && now - lastThrottledRenderMs >= THROTTLED_FRAME_MS) {
          lastThrottledRenderMs = now;
          redrawOled((now % 2400) / 2400);
        } else if (
          isBooting &&
          lastRenderedBoot !== current.bootProgress &&
          now - lastBootDrawMs >= THROTTLED_FRAME_MS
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
        if (now - lastThrottledRenderMs >= THROTTLED_FRAME_MS) {
          lastThrottledRenderMs = now;
          if (needsStandbyPulse) {
            redrawOled((now % 2400) / 2400);
          } else if (isBooting && lastRenderedBoot !== current.bootProgress) {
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

    sceneApiRef.current = {
      syncThemeAndLed: () => {
        const current = propsRef.current;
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
        const current = propsRef.current;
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
        const isContinuousBoot =
          current.powerState === 'booting' &&
          !current.reducedMotion &&
          current.bootProgress > 0 &&
          current.bootProgress < 1;

        if (!isContinuousBoot || now - lastBootDrawMs >= THROTTLED_FRAME_MS) {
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

    const updateCanvasSize = (): void => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width <= 0 || height <= 0) return;

      const aspect = width / height;
      const { zCam, camY } = computeCameraPlacement(aspect);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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

    applyConsoleThemeMaterials(
      materials,
      propsRef.current.theme,
      propsRef.current.powerState,
      propsRef.current.bootProgress,
    );
    redrawOled(0.5);
    updateCanvasSize();

    const updateScreenHover = (
      hit: { key: InteractiveTargetKey; uv?: THREE.Vector2 } | null,
    ): void => {
      const prevHoveredAction = hoveredActionId;
      const prevHoveredClear = hoveredClearProject;

      hoveredTarget = hit?.key ?? null;
      if (
        hit?.key === 'screen' &&
        hit.uv &&
        propsRef.current.powerState === 'active'
      ) {
        const screenHit = hitTestScreenUv(
          hit.uv.x,
          hit.uv.y,
          Boolean(propsRef.current.projectTitle?.trim()),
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
      updateScreenHover(event.pointerType === 'touch' ? null : hit);

      if (hit && hit.key !== 'screen' && hit.key !== 'body') {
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
        const totalTravel = Math.hypot(
          event.clientX - pointerStartX,
          event.clientY - pointerStartY,
        );
        maxTravelPx = Math.max(maxTravelPx, totalTravel);

        const dx = event.clientX - pointerLastX;
        const dy = event.clientY - pointerLastY;
        pointerLastX = event.clientX;
        pointerLastY = event.clientY;

        if (!isDragging && maxTravelPx >= DRAG_THRESHOLD_PX) {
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
          const baseYaw =
            propsRef.current.powerState === 'standby' ? STANDBY_YAW : 0;
          dragYawOffset = yaw - baseYaw;
          dragPitchOffset = pitch;
          updateScreenHover(null);
        }

        if (isDragging) {
          const rect = canvas.getBoundingClientRect();
          const scale = Math.max(240, Math.min(rect.width, rect.height));
          dragYawOffset = clamp(
            dragYawOffset + (dx / scale) * 1.9,
            -YAW_MAX - 0.16,
            YAW_MAX + 0.16,
          );
          dragPitchOffset = clamp(
            dragPitchOffset + (dy / scale) * 1.45,
            -PITCH_MAX,
            PITCH_MAX,
          );
          syncCursor();
          wakeLoop();
        }
        return;
      }

      if (event.pointerType === 'touch') return;

      updateHoverParallaxFromPointer(event.clientX, event.clientY);
      updateScreenHover(raycastAtClientPoint(event.clientX, event.clientY));
      if (!propsRef.current.reducedMotion) {
        wakeLoop();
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
      syncCursor();
      wakeLoop();
    };

    const handlePointerUp = (event: PointerEvent): void => {
      if (activePointerId !== event.pointerId) return;

      const wasClick = maxTravelPx < DRAG_THRESHOLD_PX;
      const hit = raycastAtClientPoint(event.clientX, event.clientY);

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

      if (!wasClick || !hit) return;

      const current = propsRef.current;

      if (hit.key === 'power') {
        triggerButtonPress('power');
        current.onTogglePower();
        return;
      }

      if (current.powerState === 'standby') {
        triggerButtonPress(
          hit.key !== 'screen' && hit.key !== 'body' ? hit.key : 'power',
        );
        current.onTogglePower();
        return;
      }

      if (current.powerState !== 'active') {
        if (hit.key !== 'screen' && hit.key !== 'body') {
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
        case 'dpad-ok': {
          triggerButtonPress('dpad-ok');
          const action = CONSOLE_ACTIONS[normalizeActionIndex(current.selectedIndex)];
          if (action) {
            current.onTriggerAction(action.id);
          }
          break;
        }
        case 'dial':
          triggerButtonPress('dial');
          current.onCycleTopic(1);
          break;
        case 'screen': {
          if (!hit.uv) break;
          const screenHit = hitTestScreenUv(
            hit.uv.x,
            hit.uv.y,
            Boolean(current.projectTitle?.trim()),
          );
          if (screenHit?.type === 'clear-project') {
            current.onClearProjectHint();
          } else if (screenHit?.type === 'row') {
            current.onTriggerAction(screenHit.actionId);
          }
          break;
        }
        case 'body':
          break;
      }
    };

    const handlePointerCancel = (event: PointerEvent): void => {
      if (activePointerId !== event.pointerId) return;
      hoverParallaxX = 0;
      hoverParallaxY = 0;
      releasePointerState(event.pointerId);
    };

    const handlePointerLeave = (): void => {
      if (isDragging) return;
      hoverParallaxX = 0;
      hoverParallaxY = 0;
      updateScreenHover(null);
      wakeLoop();
    };

    const handleContextLost = (event: Event): void => {
      event.preventDefault();
      cancelFrame();
      propsRef.current.onContextLost();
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

    return () => {
      sceneApiRef.current = null;
      cancelFrame();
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
      envRT.dispose();
      renderer.dispose();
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
