import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { ConsolePowerState } from './connectConsoleModel';
import {
  CABLE_BOTTOM_ANCHOR_Y,
  DIAL_CENTER_X,
  DIAL_CENTER_Y,
  DPAD_CENTER_X,
  DPAD_CENTER_Y,
  SCREEN_CENTER_Y,
  SPEAKER_DOTS_CENTER_Y,
  SPEAKER_DOTS_ROW_STEP,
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

function buildChassisAndScreen(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
): void {
  const chassisGeom = track(new RoundedBoxGeometry(2.44, 2.66, 0.34, 5, 0.14));
  const chassisMesh = new THREE.Mesh(chassisGeom, materials.chassis);
  consoleGroup.add(chassisMesh);
  registerInteractive(chassisMesh, 'body');

  const rearSeamGeom = track(new RoundedBoxGeometry(1.72, 1.12, 0.012, 2, 0.06));
  const rearSeamMesh = new THREE.Mesh(rearSeamGeom, materials.recess);
  rearSeamMesh.position.set(0, -0.22, -0.171);
  consoleGroup.add(rearSeamMesh);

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

  const ventGeom = track(new THREE.CapsuleGeometry(0.009, 0.24, 4, 8));
  [-0.78, -0.44].forEach((ventX) => {
    const ventMesh = new THREE.Mesh(ventGeom, materials.detail);
    ventMesh.rotation.z = Math.PI / 2;
    ventMesh.position.set(ventX, 1.14, 0.167);
    consoleGroup.add(ventMesh);
  });
}

function buildDpadAndSpeaker(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
  dummy: THREE.Object3D,
): void {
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
  const speakerDots = track(
    new THREE.InstancedMesh(speakerDotGeom, materials.detail, 12),
  );
  let dotIdx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      dummy.position.set(
        DPAD_CENTER_X + (col - 1.5) * 0.09,
        SPEAKER_DOTS_CENTER_Y + (1 - row) * SPEAKER_DOTS_ROW_STEP,
        0.168,
      );
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      speakerDots.setMatrixAt(dotIdx++, dummy.matrix);
    }
  }
  speakerDots.instanceMatrix.needsUpdate = true;
  consoleGroup.add(speakerDots);
}

function buildPowerAndLed(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): void {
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
}

function buildRotaryDial(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
  dummy: THREE.Object3D,
): THREE.Group {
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
  const dialKnurls = track(
    new THREE.InstancedMesh(dialKnurlGeom, materials.dial, dialKnurlCount),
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
  registerInteractive(dialKnurls, 'dial');
  registerInteractive(dialNotchMesh, 'dial');
  controlMotion.dial = { target: dialGroup, restZ: 0.172, offsetZ: 0, velZ: 0 };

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
