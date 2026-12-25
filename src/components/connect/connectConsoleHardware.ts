import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { ConsolePowerState } from './connectConsoleModel';
import {
  CABLE_BOTTOM_ANCHOR_Y,
  DIAL_CENTER_X,
  DIAL_CENTER_Y,
  DPAD_CENTER_Y,
  SCREEN_CENTER_Y,
  getConsoleDialNotchVisualState,
  getConsoleLedVisualState,
  getConsoleThemePalette,
  type ConsoleTheme,
  type InteractiveTargetKey,
  type PressableControlKey,
} from './connectConsoleRig';

export type TrackDisposable = <T extends { dispose(): void }>(item: T) => T;

export interface ControlMotionState {
  target: THREE.Object3D;
  restZ: number;
  offsetZ: number;
  velZ: number;
}

export interface ConsoleMaterials {
  chassis: THREE.MeshStandardMaterial;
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

export interface HardwareRig {
  consoleGroup: THREE.Group;
  dialGroup: THREE.Group;
  glassMesh: THREE.Mesh;
  usbPlugGroup: THREE.Group;
  cableMesh: THREE.Mesh;
  interactiveMeshes: Map<THREE.Object3D, InteractiveTargetKey>;
  raycastTargets: THREE.Object3D[];
  controlMotion: Record<PressableControlKey, ControlMotionState>;
}

type RegisterInteractive = (
  mesh: THREE.Object3D,
  key: InteractiveTargetKey,
) => void;

export function createConsoleMaterials(): ConsoleMaterials {
  return {
    chassis: new THREE.MeshStandardMaterial({
      color: '#F5F3EE',
      roughness: 0.44,
      metalness: 0.08,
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
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.18,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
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
      color: '#141414',
      roughness: 0.45,
      metalness: 0.08,
    }),
  };
}

export function applyConsoleThemeMaterials(
  materials: ConsoleMaterials,
  theme: ConsoleTheme,
  powerState: ConsolePowerState,
  bootProgress: number,
): void {
  const palette = getConsoleThemePalette(theme);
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

  const ledState = getConsoleLedVisualState(theme, powerState, bootProgress);
  materials.led.color.set(ledState.color);
  materials.led.emissive.set(ledState.emissive);
  materials.led.emissiveIntensity = ledState.emissiveIntensity;

  const dialNotchState = getConsoleDialNotchVisualState(powerState);
  materials.dialNotch.color.set(dialNotchState.color);
  materials.dialNotch.emissive.set(dialNotchState.emissive);
  materials.dialNotch.emissiveIntensity = dialNotchState.emissiveIntensity;
}

export function addStudioLights(scene: THREE.Scene, isMobile = false): void {
  const hemiLight = new THREE.HemisphereLight(
    '#FFFDF9',
    isMobile ? '#E2C8B8' : '#7A250A',
    isMobile ? 1.48 : 0.68,
  );
  const keyLight = new THREE.DirectionalLight('#FFFFFF', isMobile ? 1.62 : 1.35);
  keyLight.position.set(3.0, 4.2, 5.4);
  const rimLight = new THREE.DirectionalLight('#FFE4D6', isMobile ? 0.95 : 0.72);
  rimLight.position.set(-3.6, 2.2, -2.8);
  const fillLight = new THREE.DirectionalLight('#FFF6EE', isMobile ? 0.68 : 0.36);
  fillLight.position.set(0.8, -3.0, 3.0);
  scene.add(hemiLight, keyLight, rimLight, fillLight);
}

export function updateCableTubeGeometry(
  cableMesh: THREE.Mesh,
  consoleGroup: THREE.Group,
  plugOffsetY = 0,
): void {
  consoleGroup.updateMatrixWorld(true);
  // Anchor cable start directly inside the moving USB boot so plug & cord stay locked together
  const start = new THREE.Vector3(0, -1.69 + plugOffsetY, 0).applyMatrix4(
    consoleGroup.matrixWorld,
  );
  const tangentTop = new THREE.Vector3(0, -1.84 + plugOffsetY, 0).applyMatrix4(
    consoleGroup.matrixWorld,
  );
  const endY = Math.min(CABLE_BOTTOM_ANCHOR_Y - 0.25, tangentTop.y - 0.55);
  const midY = THREE.MathUtils.lerp(tangentTop.y, endY, 0.42);
  const approachY = THREE.MathUtils.lerp(tangentTop.y, endY, 0.74);

  const mid = new THREE.Vector3(tangentTop.x * 0.45, midY, tangentTop.z * 0.45);
  const approach = new THREE.Vector3(tangentTop.x * 0.12, approachY, tangentTop.z * 0.12);
  const end = new THREE.Vector3(0, endY, 0);

  const curve = new THREE.CatmullRomCurve3([start, tangentTop, mid, approach, end]);
  const nextGeometry = new THREE.TubeGeometry(curve, 16, 0.048, 8, false);
  const prevGeometry = cableMesh.geometry;
  cableMesh.geometry = nextGeometry;
  prevGeometry.dispose();
}

function createButtonIconTexture(
  symbol: string,
  track: TrackDisposable,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = '#FFF8F2';
    ctx.fillStyle = '#FFF8F2';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;

    if (symbol === 'instagram') {
      ctx.beginPath();
      ctx.roundRect(54, 54, 148, 148, 42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 128, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(170, 86, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (symbol === 'email') {
      // Crisp chat / message bubble icon
      ctx.beginPath();
      ctx.roundRect(48, 58, 160, 114, 28);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(86, 170);
      ctx.lineTo(74, 204);
      ctx.lineTo(124, 170);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#25262B';
      ctx.fillRect(82, 96, 92, 13);
      ctx.fillRect(82, 126, 66, 13);
    } else {
      // GitHub Octocat mark
      ctx.beginPath();
      ctx.arc(128, 128, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#25262B';
      ctx.beginPath();
      // Cat head + ears
      ctx.moveTo(90, 96);
      ctx.lineTo(84, 72);
      ctx.quadraticCurveTo(98, 74, 108, 84);
      ctx.quadraticCurveTo(128, 78, 148, 84);
      ctx.quadraticCurveTo(158, 74, 172, 72);
      ctx.lineTo(166, 96);
      ctx.quadraticCurveTo(180, 112, 176, 134);
      ctx.quadraticCurveTo(172, 156, 146, 162);
      ctx.quadraticCurveTo(150, 170, 150, 182);
      ctx.lineTo(150, 208);
      ctx.lineTo(106, 208);
      ctx.lineTo(106, 182);
      ctx.quadraticCurveTo(106, 170, 110, 162);
      ctx.quadraticCurveTo(84, 156, 80, 134);
      ctx.quadraticCurveTo(76, 112, 90, 96);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSmileyTexture(
  track: TrackDisposable,
  color = '#1A1A1E',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(64, 64, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(49, 54, 5.5, 0, Math.PI * 2);
    ctx.arc(79, 54, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(64, 66, 20, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedRectShape(
  width: number,
  height: number,
  radius: number,
): THREE.Shape {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  return shape;
}

function createRoundedRectPlaneGeometry(
  width: number,
  height: number,
  radius: number,
): THREE.ShapeGeometry {
  const w = width / 2;
  const h = height / 2;
  const geom = new THREE.ShapeGeometry(createRoundedRectShape(width, height, radius), 32);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + w) / width;
    uvs[i * 2 + 1] = (pos.getY(i) + h) / height;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createDialHintTexture(track: TrackDisposable): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 96);
    ctx.fillStyle = '#1A1A1E';
    ctx.strokeStyle = '#1A1A1E';
    ctx.font = "800 36px 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↻  CLICK TO TURN', 256, 50);
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlassSheenTexture(track: TrackDisposable): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 384);
    const grad = ctx.createRadialGradient(470, 32, 8, 420, 70, 360);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.34)');
    grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildChassisAndScreen(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
): THREE.Mesh {
  const chassisGeom = track(new RoundedBoxGeometry(2.56, 2.76, 0.46, 12, 0.28));
  const chassisMesh = new THREE.Mesh(chassisGeom, materials.chassis);
  consoleGroup.add(chassisMesh);
  registerInteractive(chassisMesh, 'body');

  const rearSeamGeom = track(new RoundedBoxGeometry(1.78, 1.18, 0.012, 2, 0.06));
  const rearSeamMesh = new THREE.Mesh(rearSeamGeom, materials.recess);
  rearSeamMesh.position.set(0, -0.22, -0.231);
  consoleGroup.add(rearSeamMesh);

  const bezelGeom = track(
    new THREE.ExtrudeGeometry(createRoundedRectShape(2.24, 1.54, 0.095), {
      depth: 0.016,
      bevelEnabled: false,
      curveSegments: 32,
    }),
  );
  const bezelMesh = new THREE.Mesh(bezelGeom, materials.bezel);
  bezelMesh.position.set(0, SCREEN_CENTER_Y, 0.217);
  consoleGroup.add(bezelMesh);

  const screenGeom = track(createRoundedRectPlaneGeometry(2.16, 1.46, 0.08));
  const screenMesh = new THREE.Mesh(screenGeom, materials.screen);
  screenMesh.position.set(0, SCREEN_CENTER_Y, 0.235);
  consoleGroup.add(screenMesh);
  registerInteractive(screenMesh, 'screen');

  const glassMat = track(
    new THREE.MeshBasicMaterial({
      map: createGlassSheenTexture(track),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  const glassGeom = track(createRoundedRectPlaneGeometry(2.16, 1.46, 0.08));
  const glassMesh = new THREE.Mesh(glassGeom, glassMat);
  glassMesh.position.set(0, SCREEN_CENTER_Y, 0.24);
  consoleGroup.add(glassMesh);

  // Corner metallic grey (#A3A3A3) Phillips screws (+) seated in circular recesses
  const screwMat = track(
    new THREE.MeshStandardMaterial({
      color: '#A3A3A3',
      roughness: 0.3,
      metalness: 0.65,
    }),
  );
  const screwRecessGeom = track(new THREE.CylinderGeometry(0.062, 0.062, 0.004, 24));
  const screwGeom = track(new THREE.CylinderGeometry(0.052, 0.052, 0.008, 24));
  const screwSlotGeom = track(new THREE.BoxGeometry(0.056, 0.013, 0.008));
  [
    [-1.02, -1.16],
    [1.02, -1.16],
  ].forEach(([sx, sy]) => {
    const recess = new THREE.Mesh(screwRecessGeom, materials.detail);
    recess.rotation.x = Math.PI / 2;
    recess.position.set(sx, sy, 0.229);
    const screw = new THREE.Mesh(screwGeom, screwMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, 0.231);
    const slotH = new THREE.Mesh(screwSlotGeom, materials.detail);
    slotH.position.set(sx, sy, 0.234);
    const slotV = new THREE.Mesh(screwSlotGeom, materials.detail);
    slotV.rotation.z = Math.PI / 2;
    slotV.position.set(sx, sy, 0.234);
    consoleGroup.add(recess, screw, slotH, slotV);
  });

  // Top-right side speaker vent slots (+X edge)
  const sideVentGeom = track(new THREE.BoxGeometry(0.014, 0.034, 0.11));
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(sideVentGeom, materials.detail);
    vent.rotation.x = 0.22;
    vent.position.set(1.275, 0.72 + i * 0.08, 0);
    consoleGroup.add(vent);
  }

  return glassMesh;
}

function buildDpadAndSpeaker(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): void {
  const btnGeom = track(new THREE.CylinderGeometry(0.11, 0.114, 0.062, 48));
  const iconPlaneGeom = track(new THREE.PlaneGeometry(0.135, 0.135));

  const socialButtons: Array<{
    key: 'btn-instagram' | 'btn-email' | 'btn-github';
    symbol: 'instagram' | 'email' | 'github';
    x: number;
  }> = [
    { key: 'btn-instagram', symbol: 'instagram', x: -0.82 },
    { key: 'btn-email', symbol: 'email', x: -0.53 },
    { key: 'btn-github', symbol: 'github', x: -0.24 },
  ];

  socialButtons.forEach((spec) => {
    const btnGroup = new THREE.Group();
    btnGroup.position.set(spec.x, DPAD_CENTER_Y, 0.248);
    const btnMesh = new THREE.Mesh(btnGeom, materials.button);
    btnMesh.rotation.x = Math.PI / 2;

    const iconMat = track(
      new THREE.MeshBasicMaterial({
        map: createButtonIconTexture(spec.symbol, track),
        transparent: true,
        toneMapped: false,
      }),
    );
    const iconMesh = new THREE.Mesh(iconPlaneGeom, iconMat);
    iconMesh.position.z = 0.033;

    btnGroup.add(btnMesh, iconMesh);
    consoleGroup.add(btnGroup);
    registerInteractive(btnMesh, spec.key);
    registerInteractive(iconMesh, spec.key);
    controlMotion[spec.key] = { target: btnGroup, restZ: 0.248, offsetZ: 0, velZ: 0 };
  });

  // 3 horizontal speaker slit lines on lower-left
  const slitGeom = track(new THREE.CapsuleGeometry(0.015, 0.44, 4, 8));
  for (let i = 0; i < 3; i++) {
    const slit = new THREE.Mesh(slitGeom, materials.detail);
    slit.rotation.z = Math.PI / 2;
    slit.position.set(-0.66, -0.78 - i * 0.075, 0.23);
    consoleGroup.add(slit);
  }

  // Cute smiley badge + mini '+' detail beside speaker slits
  const smileyMat = track(
    new THREE.MeshBasicMaterial({
      map: createSmileyTexture(track),
      transparent: true,
      toneMapped: false,
    }),
  );
  const smileyGeom = track(new THREE.PlaneGeometry(0.14, 0.14));
  const smileyMesh = new THREE.Mesh(smileyGeom, smileyMat);
  smileyMesh.position.set(-0.24, -0.87, 0.232);
  consoleGroup.add(smileyMesh);

  const plusGeom = track(new THREE.BoxGeometry(0.048, 0.014, 0.005));
  const plusH = new THREE.Mesh(plusGeom, materials.detail);
  plusH.position.set(-0.11, -0.85, 0.231);
  const plusV = new THREE.Mesh(plusGeom, materials.detail);
  plusV.rotation.z = Math.PI / 2;
  plusV.position.set(-0.11, -0.85, 0.231);
  consoleGroup.add(plusH, plusV);
}

function buildPowerAndLed(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): void {
  // Dual protruding rounded side buttons on right (+X) edge
  const powerGroup = new THREE.Group();
  powerGroup.position.set(1.29, -0.42, 0);
  const powerBtnGeom = track(new RoundedBoxGeometry(0.11, 0.16, 0.13, 6, 0.048));
  const topPowerMesh = new THREE.Mesh(powerBtnGeom, materials.button);
  topPowerMesh.position.y = 0.12;
  const botPowerMesh = new THREE.Mesh(powerBtnGeom, materials.button);
  botPowerMesh.position.y = -0.12;
  powerGroup.add(topPowerMesh, botPowerMesh);
  consoleGroup.add(powerGroup);
  registerInteractive(topPowerMesh, 'power');
  registerInteractive(botPowerMesh, 'power');
  controlMotion.power = { target: powerGroup, restZ: 0, offsetZ: 0, velZ: 0 };
}

function buildRotaryDial(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): THREE.Group {
  const dialGroup = new THREE.Group();
  dialGroup.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.234);
  consoleGroup.add(dialGroup);

  // Clean matte-black rotary knob matching the 3 minimal icon buttons beside it,
  // with a single crisp warm-white indicator dash at 12 o'clock so rotation is unmistakable.
  const dialBodyGeom = track(new THREE.CylinderGeometry(0.31, 0.325, 0.11, 64));
  const dialBodyMesh = new THREE.Mesh(dialBodyGeom, materials.dial);
  dialBodyMesh.rotation.x = Math.PI / 2;
  dialBodyMesh.position.z = 0.05;

  const dialMarkMat = track(
    new THREE.MeshBasicMaterial({
      color: '#FFF8F2',
      toneMapped: false,
    }),
  );
  const dialMarkGeom = track(new RoundedBoxGeometry(0.026, 0.11, 0.008, 3, 0.012));
  const dialMarkMesh = new THREE.Mesh(dialMarkGeom, dialMarkMat);
  dialMarkMesh.position.set(0, 0.175, 0.106);

  dialGroup.add(dialBodyMesh, dialMarkMesh);
  registerInteractive(dialBodyMesh, 'dial');
  registerInteractive(dialMarkMesh, 'dial');

  // Subtle hardware silkscreen label printed on the cream chassis right beneath the knob
  const dialHintMat = track(
    new THREE.MeshBasicMaterial({
      map: createDialHintTexture(track),
      transparent: true,
      opacity: 0.72,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  const dialHintMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.58, 0.11)),
    dialHintMat,
  );
  dialHintMesh.position.set(DIAL_CENTER_X, DIAL_CENTER_Y - 0.405, 0.232);
  consoleGroup.add(dialHintMesh);
  registerInteractive(dialHintMesh, 'dial');

  // Deeply ridged black scroll wheel on +X edge
  const sideWheelGroup = new THREE.Group();
  sideWheelGroup.position.set(1.31, 0.08, 0);
  const sideWheelGeom = track(new THREE.CylinderGeometry(0.185, 0.185, 0.12, 48));
  const sideWheelMesh = new THREE.Mesh(sideWheelGeom, materials.dial);
  sideWheelMesh.rotation.z = Math.PI / 2;
  sideWheelGroup.add(sideWheelMesh);

  const ridgeGeom = track(new THREE.BoxGeometry(0.122, 0.022, 0.022));
  const ridgeCount = 24;
  const sideRidges = track(
    new THREE.InstancedMesh(ridgeGeom, materials.detail, ridgeCount),
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ridgeCount; i++) {
    const angle = (i / ridgeCount) * Math.PI * 2;
    dummy.position.set(0, Math.cos(angle) * 0.178, Math.sin(angle) * 0.178);
    dummy.rotation.set(angle, 0, 0);
    dummy.updateMatrix();
    sideRidges.setMatrixAt(i, dummy.matrix);
  }
  sideRidges.instanceMatrix.needsUpdate = true;
  sideWheelGroup.add(sideRidges);

  consoleGroup.add(sideWheelGroup);
  registerInteractive(sideWheelMesh, 'side-wheel');
  registerInteractive(sideRidges, 'side-wheel');

  controlMotion.dial = { target: dialGroup, restZ: 0.234, offsetZ: 0, velZ: 0 };
  return dialGroup;
}

function buildUsbCable(
  scene: THREE.Scene,
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
): { usbPlugGroup: THREE.Group; cableMesh: THREE.Mesh } {
  // Recessed silver-white oval USB-C port with dark horizontal slot
  const usbRimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#E5E7EB',
      roughness: 0.22,
      metalness: 0.45,
    }),
  );
  const usbRimGeom = track(new RoundedBoxGeometry(0.38, 0.026, 0.15, 4, 0.055));
  const usbRimMesh = new THREE.Mesh(usbRimGeom, usbRimMat);
  usbRimMesh.position.set(0, -1.372, 0);
  const usbPortGeom = track(new RoundedBoxGeometry(0.24, 0.03, 0.032, 3, 0.012));
  const usbPortMesh = new THREE.Mesh(usbPortGeom, materials.detail);
  usbPortMesh.position.set(0, -1.376, 0);
  consoleGroup.add(usbRimMesh, usbPortMesh);

  const usbPlugGroup = new THREE.Group();
  const usbCollarGeom = track(new RoundedBoxGeometry(0.42, 0.26, 0.19, 5, 0.055));
  const usbCollarMesh = new THREE.Mesh(usbCollarGeom, materials.cableCollar);
  usbCollarMesh.position.set(0, -1.49, 0);

  const plugSmileyMat = track(
    new THREE.MeshBasicMaterial({
      map: createSmileyTexture(track, '#FFF8F2'),
      transparent: true,
      toneMapped: false,
    }),
  );
  const plugSmileyMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.14, 0.14)),
    plugSmileyMat,
  );
  plugSmileyMesh.position.set(-0.02, -1.49, 0.098);

  const plugPlusMat = track(
    new THREE.MeshBasicMaterial({
      color: '#FFF8F2',
      toneMapped: false,
    }),
  );
  const plugPlusGeom = track(new THREE.BoxGeometry(0.038, 0.011, 0.004));
  const plugPlusH = new THREE.Mesh(plugPlusGeom, plugPlusMat);
  plugPlusH.position.set(0.09, -1.47, 0.097);
  const plugPlusV = new THREE.Mesh(plugPlusGeom, plugPlusMat);
  plugPlusV.rotation.z = Math.PI / 2;
  plugPlusV.position.set(0.09, -1.47, 0.097);

  // Top radius 0.088 meets collar; bottom radius 0.052 tapers cleanly to the 0.048 cable
  const usbBootGeom = track(new THREE.CylinderGeometry(0.088, 0.052, 0.15, 20));
  const usbBootMesh = new THREE.Mesh(usbBootGeom, materials.cableCollar);
  usbBootMesh.position.set(0, -1.67, 0);

  usbPlugGroup.add(usbCollarMesh, plugSmileyMesh, plugPlusH, plugPlusV, usbBootMesh);
  consoleGroup.add(usbPlugGroup);

  const initialCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.48, 0),
    new THREE.Vector3(0, -1.8, 0),
    new THREE.Vector3(0, CABLE_BOTTOM_ANCHOR_Y, 0),
  ]);
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(initialCurve, 20, 0.048, 12, false),
    materials.cable,
  );
  scene.add(cableMesh);
  return { usbPlugGroup, cableMesh };
}

export function buildConsoleHardwareRig(
  scene: THREE.Scene,
  materials: ConsoleMaterials,
  track: TrackDisposable,
): HardwareRig {
  const consoleGroup = new THREE.Group();
  scene.add(consoleGroup);

  const interactiveMeshes = new Map<THREE.Object3D, InteractiveTargetKey>();
  const raycastTargets: THREE.Object3D[] = [];
  const registerInteractive: RegisterInteractive = (mesh, key) => {
    interactiveMeshes.set(mesh, key);
    raycastTargets.push(mesh);
  };

  const controlMotion = {} as Record<PressableControlKey, ControlMotionState>;

  const glassMesh = buildChassisAndScreen(
    consoleGroup,
    materials,
    track,
    registerInteractive,
  );
  buildDpadAndSpeaker(
    consoleGroup,
    materials,
    track,
    registerInteractive,
    controlMotion,
  );
  buildPowerAndLed(
    consoleGroup,
    materials,
    track,
    registerInteractive,
    controlMotion,
  );
  const dialGroup = buildRotaryDial(
    consoleGroup,
    materials,
    track,
    registerInteractive,
    controlMotion,
  );
  const { usbPlugGroup, cableMesh } = buildUsbCable(
    scene,
    consoleGroup,
    materials,
    track,
  );

  return {
    consoleGroup,
    dialGroup,
    glassMesh,
    usbPlugGroup,
    cableMesh,
    interactiveMeshes,
    raycastTargets,
    controlMotion,
  };
}
