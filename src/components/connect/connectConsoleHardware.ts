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

export interface HardwareRig {
  consoleGroup: THREE.Group;
  dialGroup: THREE.Group;
  cableMesh: THREE.Mesh;
  interactiveMeshes: Map<THREE.Object3D, InteractiveTargetKey>;
  raycastTargets: THREE.Object3D[];
  controlMotion: Record<PressableControlKey, ControlMotionState>;
}

type RegisterInteractive = (
  mesh: THREE.Object3D,
  key: InteractiveTargetKey,
) => void;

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

export function createConsoleMaterials(): ConsoleMaterials {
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
      color: '#2E3442',
      roughness: 0.62,
      metalness: 0.06,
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

export function addStudioLights(scene: THREE.Scene): void {
  const hemiLight = new THREE.HemisphereLight('#F8FAFC', '#1E293B', 0.45);
  const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.35);
  keyLight.position.set(3.2, 4.5, 5.2);
  const rimLight = new THREE.DirectionalLight('#93C5FD', 0.95);
  rimLight.position.set(-3.8, 2.0, -3.2);
  const fillLight = new THREE.DirectionalLight('#CBD5E1', 0.42);
  fillLight.position.set(0.8, -3.2, 3.0);
  scene.add(hemiLight, keyLight, rimLight, fillLight);
}

export function updateCableTubeGeometry(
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

function createButtonIconTexture(
  symbol: string,
  track: TrackDisposable,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = '#FFF8F2';
    ctx.fillStyle = '#FFF8F2';
    ctx.lineWidth = 6;
    if (symbol === 'email') {
      ctx.strokeRect(26, 36, 76, 56);
      ctx.beginPath();
      ctx.moveTo(26, 40);
      ctx.lineTo(64, 68);
      ctx.lineTo(102, 40);
      ctx.stroke();
    } else if (symbol === 'linkedin') {
      ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('in', 64, 66);
    } else {
      ctx.beginPath();
      ctx.arc(64, 64, 28, Math.PI * 0.68, Math.PI * 2.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(52, 58, 4, 0, Math.PI * 2);
      ctx.arc(76, 58, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSmileyTexture(track: TrackDisposable): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = '#1A1A1E';
    ctx.fillStyle = '#1A1A1E';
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

function buildChassisAndScreen(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
): void {
  const chassisGeom = track(new RoundedBoxGeometry(2.44, 2.66, 0.34, 6, 0.22));
  const chassisMesh = new THREE.Mesh(chassisGeom, materials.chassis);
  consoleGroup.add(chassisMesh);
  registerInteractive(chassisMesh, 'body');

  const frontSeamGeom = track(
    createRoundedRectLipGeometry(2.26, 2.48, 0.16, 2.23, 2.45, 0.148, 0.004),
  );
  const frontSeamMesh = new THREE.Mesh(frontSeamGeom, materials.detail);
  frontSeamMesh.position.set(0, 0, 0.168);
  consoleGroup.add(frontSeamMesh);

  const rearSeamGeom = track(new RoundedBoxGeometry(1.72, 1.12, 0.012, 2, 0.06));
  const rearSeamMesh = new THREE.Mesh(rearSeamGeom, materials.recess);
  rearSeamMesh.position.set(0, -0.22, -0.171);
  consoleGroup.add(rearSeamMesh);

  const bezelGeom = track(new RoundedBoxGeometry(2.04, 1.44, 0.04, 4, 0.09));
  const bezelMesh = new THREE.Mesh(bezelGeom, materials.bezel);
  bezelMesh.position.set(0, SCREEN_CENTER_Y, 0.16);
  consoleGroup.add(bezelMesh);
  registerInteractive(bezelMesh, 'body');

  const bezelLipGeom = track(
    createRoundedRectLipGeometry(2.0, 1.41, 0.08, 1.86, 1.37, 0.036, 0.012),
  );
  const bezelLipMesh = new THREE.Mesh(bezelLipGeom, materials.bezel);
  bezelLipMesh.position.set(0, SCREEN_CENTER_Y, 0.178);
  consoleGroup.add(bezelLipMesh);

  const screenGeom = track(new THREE.PlaneGeometry(1.88, 1.38));
  const screenMesh = new THREE.Mesh(screenGeom, materials.screen);
  screenMesh.position.set(0, SCREEN_CENTER_Y, 0.181);
  consoleGroup.add(screenMesh);
  registerInteractive(screenMesh, 'screen');

  const glassGeom = track(new THREE.PlaneGeometry(1.9, 1.39));
  const glassMesh = new THREE.Mesh(glassGeom, materials.glass);
  glassMesh.position.set(0, SCREEN_CENTER_Y, 0.189);
  consoleGroup.add(glassMesh);

  // Corner Phillips screws (+)
  const screwGeom = track(new THREE.CylinderGeometry(0.038, 0.038, 0.008, 16));
  const screwSlotGeom = track(new THREE.BoxGeometry(0.04, 0.009, 0.01));
  [
    [-0.98, -1.12],
    [0.98, -1.12],
  ].forEach(([sx, sy]) => {
    const screw = new THREE.Mesh(screwGeom, materials.detail);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, 0.171);
    const slotH = new THREE.Mesh(screwSlotGeom, materials.recess);
    slotH.position.set(sx, sy, 0.173);
    const slotV = new THREE.Mesh(screwSlotGeom, materials.recess);
    slotV.rotation.z = Math.PI / 2;
    slotV.position.set(sx, sy, 0.173);
    consoleGroup.add(screw, slotH, slotV);
  });

  // Top-right side speaker vent slots (+X edge)
  const sideVentGeom = track(new THREE.BoxGeometry(0.014, 0.034, 0.11));
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(sideVentGeom, materials.detail);
    vent.position.set(1.22, 0.72 + i * 0.08, 0);
    consoleGroup.add(vent);
  }
}

function buildDpadAndSpeaker(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
  _dummy: THREE.Object3D,
): void {
  const btnWellGeom = track(new THREE.CylinderGeometry(0.118, 0.122, 0.01, 24));
  const btnGeom = track(new THREE.CylinderGeometry(0.104, 0.108, 0.048, 24));
  const iconPlaneGeom = track(new THREE.PlaneGeometry(0.13, 0.13));

  const socialButtons: Array<{
    key: 'btn-email' | 'btn-linkedin' | 'btn-github';
    symbol: 'email' | 'linkedin' | 'github';
    x: number;
  }> = [
    { key: 'btn-email', symbol: 'email', x: -0.82 },
    { key: 'btn-linkedin', symbol: 'linkedin', x: -0.54 },
    { key: 'btn-github', symbol: 'github', x: -0.26 },
  ];

  socialButtons.forEach((spec) => {
    const well = new THREE.Mesh(btnWellGeom, materials.recess);
    well.rotation.x = Math.PI / 2;
    well.position.set(spec.x, DPAD_CENTER_Y, 0.168);
    consoleGroup.add(well);

    const btnGroup = new THREE.Group();
    btnGroup.position.set(spec.x, DPAD_CENTER_Y, 0.184);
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
    iconMesh.position.z = 0.026;

    btnGroup.add(btnMesh, iconMesh);
    consoleGroup.add(btnGroup);
    registerInteractive(btnMesh, spec.key);
    registerInteractive(iconMesh, spec.key);
    controlMotion[spec.key] = { target: btnGroup, restZ: 0.184, offsetZ: 0, velZ: 0 };
  });

  // 4 horizontal speaker slit lines on lower-left
  const slitGeom = track(new THREE.CapsuleGeometry(0.012, 0.44, 4, 8));
  for (let i = 0; i < 4; i++) {
    const slit = new THREE.Mesh(slitGeom, materials.detail);
    slit.rotation.z = Math.PI / 2;
    slit.position.set(-0.66, -0.78 - i * 0.06, 0.17);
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
  smileyMesh.position.set(-0.24, -0.87, 0.172);
  consoleGroup.add(smileyMesh);

  const plusGeom = track(new THREE.BoxGeometry(0.036, 0.009, 0.004));
  const plusH = new THREE.Mesh(plusGeom, materials.detail);
  plusH.position.set(-0.11, -0.85, 0.171);
  const plusV = new THREE.Mesh(plusGeom, materials.detail);
  plusV.rotation.z = Math.PI / 2;
  plusV.position.set(-0.11, -0.85, 0.171);
  consoleGroup.add(plusH, plusV);
}

function buildPowerAndLed(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): void {
  // Side-mounted power/rocker button on right (+X) edge
  const powerGroup = new THREE.Group();
  powerGroup.position.set(1.22, -0.35, 0);
  const powerPillGeom = track(new RoundedBoxGeometry(0.075, 0.34, 0.12, 3, 0.025));
  const powerPillMesh = new THREE.Mesh(powerPillGeom, materials.button);
  powerGroup.add(powerPillMesh);
  consoleGroup.add(powerGroup);
  registerInteractive(powerPillMesh, 'power');
  controlMotion.power = { target: powerGroup, restZ: 0, offsetZ: 0, velZ: 0 };

  // Subtle status LED dot on upper-right bezel corner
  const ledSphereGeom = track(new THREE.SphereGeometry(0.024, 14, 14));
  const ledMesh = new THREE.Mesh(ledSphereGeom, materials.led);
  ledMesh.position.set(0.96, 1.11, 0.171);
  consoleGroup.add(ledMesh);
}

function buildRotaryDial(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
  _dummy: THREE.Object3D,
): THREE.Group {
  const dialWellGeom = track(new THREE.CylinderGeometry(0.39, 0.4, 0.012, 48));
  const dialWell = new THREE.Mesh(dialWellGeom, materials.recess);
  dialWell.rotation.x = Math.PI / 2;
  dialWell.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.168);
  consoleGroup.add(dialWell);

  const dialGroup = new THREE.Group();
  dialGroup.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.176);
  consoleGroup.add(dialGroup);

  const dialBodyGeom = track(new THREE.CylinderGeometry(0.355, 0.37, 0.075, 48));
  const dialBodyMesh = new THREE.Mesh(dialBodyGeom, materials.dial);
  dialBodyMesh.rotation.x = Math.PI / 2;
  dialBodyMesh.position.z = 0.032;

  const dialNotchGeom = track(new RoundedBoxGeometry(0.036, 0.095, 0.012, 2, 0.012));
  const dialNotchMesh = new THREE.Mesh(dialNotchGeom, materials.dialNotch);
  dialNotchMesh.position.set(0, 0.21, 0.07);

  dialGroup.add(dialBodyMesh, dialNotchMesh);
  registerInteractive(dialBodyMesh, 'dial');
  registerInteractive(dialNotchMesh, 'dial');

  // Side-mounted rotary wheel on +X edge
  const sideWheelGeom = track(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 28));
  const sideWheelMesh = new THREE.Mesh(sideWheelGeom, materials.dial);
  sideWheelMesh.rotation.z = Math.PI / 2;
  sideWheelMesh.position.set(1.25, 0.18, 0);
  consoleGroup.add(sideWheelMesh);
  registerInteractive(sideWheelMesh, 'dial');

  controlMotion.dial = { target: dialGroup, restZ: 0.176, offsetZ: 0, velZ: 0 };
  return dialGroup;
}

function buildUsbCable(
  scene: THREE.Scene,
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
): THREE.Mesh {
  const usbCollarGeom = track(new RoundedBoxGeometry(0.32, 0.09, 0.16, 3, 0.03));
  const usbCollarMesh = new THREE.Mesh(usbCollarGeom, materials.cableCollar);
  usbCollarMesh.position.set(0, -1.36, 0);
  consoleGroup.add(usbCollarMesh);

  // Top radius 0.064 meets collar; bottom radius 0.044 tapers cleanly to the 0.034 cable
  const usbBootGeom = track(new THREE.CylinderGeometry(0.064, 0.044, 0.12, 16));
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
  return cableMesh;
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
  const dummy = new THREE.Object3D();

  buildChassisAndScreen(consoleGroup, materials, track, registerInteractive);
  buildDpadAndSpeaker(
    consoleGroup,
    materials,
    track,
    registerInteractive,
    controlMotion,
    dummy,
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
    dummy,
  );
  const cableMesh = buildUsbCable(scene, consoleGroup, materials, track);

  return {
    consoleGroup,
    dialGroup,
    cableMesh,
    interactiveMeshes,
    raycastTargets,
    controlMotion,
  };
}
