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

export interface SideButtonMotionState {
  target: THREE.Object3D;
  restX: number;
  offsetX: number;
  velX: number;
}

export interface HardwareRig {
  consoleGroup: THREE.Group;
  dialGroup: THREE.Group;
  sideWheelGroup: THREE.Group;
  sideTopMotion: SideButtonMotionState;
  sideBotMotion: SideButtonMotionState;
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
      roughness: 0.24,
      metalness: 0.34,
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

function createRoundedRectHolePath(
  width: number,
  height: number,
  radius: number,
): THREE.Path {
  const holePoints = createRoundedRectShape(width, height, radius).getPoints(48);
  holePoints.reverse();
  const hole = new THREE.Path();
  hole.setFromPoints(holePoints);
  hole.closePath();
  return hole;
}

function createRoundedRectPlaneGeometry(
  width: number,
  height: number,
  radius: number,
): THREE.ShapeGeometry {
  const w = width / 2;
  const h = height / 2;
  const geom = new THREE.ShapeGeometry(createRoundedRectShape(width, height, radius), 48);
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

function createOpticalGlassMaterial(
  track: TrackDisposable,
): THREE.ShaderMaterial {
  return track(
    new THREE.ShaderMaterial({
      uniforms: {
        uActive: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        void main() {
          vLocalPos = position.xy;
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPosition.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uActive;
        varying vec2 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        float sdRoundedBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + vec2(r);
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        }

        mat2 rot2(float a) {
          float s = sin(a);
          float c = cos(a);
          return mat2(c, -s, s, c);
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 R = reflect(-V, N);
          float ndotv = clamp(dot(N, V), 0.0, 1.0);

          // Exact cover glass rounded-rectangle SDF (matches 2.152 x 1.452, r = 0.074)
          float d = sdRoundedBox(vLocalPos, vec2(1.076, 0.726), 0.074);
          if (d > 0.001) discard;

          float fresnel = pow(max(1.0 - ndotv, 0.0), 3.4);

          // Perspective-curved softbox coordinates so reflections glide naturally as console tilts
          vec2 rUv = rot2(-0.44) * (R.xy + vLocalPos * 0.11);

          // Primary crisp studio softbox ribbon + narrow parallel secondary rim tube
          float soft1 = smoothstep(0.112, 0.080, abs(rUv.y - 0.135))
            * smoothstep(0.76, 0.34, abs(rUv.x - 0.08));
          float soft2 = smoothstep(0.026, 0.010, abs(rUv.y + 0.032))
            * smoothstep(0.68, 0.28, abs(rUv.x - 0.04));

          // Directional taper across softbox face so lower-left glass stays obsidian-deep
          float boxFade = smoothstep(-0.85, 0.65, vLocalPos.x * 0.55 + vLocalPos.y * 0.45);
          float softboxMask = soft1 * (0.38 + 0.62 * boxFade) * 0.145
            + soft2 * (0.35 + 0.65 * boxFade) * 0.095;

          // Subtle overhead key specular lobe & cool sapphire AR micro-coating
          float keyLobe = pow(clamp(dot(R, normalize(vec3(0.42, 0.56, 0.71))), 0.0, 1.0), 11.0);
          float arAngle = pow(clamp(dot(R, normalize(vec3(0.64, 0.34, 0.69))), 0.0, 1.0), 5.0);

          // Warm orange stage bounce along lower chamfer (grounds black glass in #FF4D1A world)
          float floorBounce = smoothstep(0.10, -0.32, R.y)
            * smoothstep(-0.28, -0.72, vLocalPos.y)
            * (0.45 + 0.55 * fresnel);

          // Crisp inner-edge glass chamfer catch-light (aligned past the bezel lip tuck at d = -0.006)
          float rimMask = smoothstep(0.0046, 0.0, abs(d + 0.0105));
          vec2 rimDir = normalize(vLocalPos + vec2(0.0001));
          float rimLight = clamp(0.30 + 0.70 * dot(rimDir, normalize(vec2(0.58, 0.81))), 0.0, 1.0);
          float rimSpec = rimMask * (0.14 + 0.34 * rimLight + 0.16 * fresnel);

          // Subtle warm orange counter-rim along bottom-left inner chamfer
          float rimOrange = rimMask * clamp(dot(rimDir, normalize(vec2(-0.35, -0.94))), 0.0, 1.0) * 0.16;

          // Thin dark lamination seal line & soft outer glass cavity vignette
          float sealLine = smoothstep(0.0022, 0.0, abs(d + 0.0165));
          float vignette = smoothstep(-0.14, -0.006, d) * 0.44;

          // Combine reflection light
          vec3 reflColor = vec3(0.99, 0.995, 1.0) * (softboxMask + keyLobe * 0.105 + rimSpec)
            + vec3(0.75, 0.85, 1.0) * (arAngle * 0.068 + fresnel * 0.055)
            + vec3(1.0, 0.36, 0.16) * (floorBounce * 0.085 + rimOrange);

          float reflAlpha = softboxMask
            + keyLobe * 0.095
            + arAngle * 0.060
            + fresnel * 0.055
            + floorBounce * 0.075
            + rimSpec * 0.85
            + rimOrange * 0.65;

          // Darken reflection strength gently when display is powered on so UI/games stay razor-sharp
          float activeScale = mix(1.0, 0.24, clamp(uActive, 0.0, 1.0));
          float darkAlpha = (vignette + sealLine * 0.32) * mix(1.0, 0.14, clamp(uActive, 0.0, 1.0));

          float outReflAlpha = clamp(reflAlpha * activeScale, 0.0, 0.92);
          float outAlpha = clamp(max(darkAlpha, outReflAlpha), 0.0, 0.92);

          vec3 normalizedRefl = outReflAlpha > 0.0005 ? reflColor / max(reflAlpha, 0.0005) : vec3(1.0);
          float reflMix = outAlpha > 0.0005 ? clamp(outReflAlpha / outAlpha, 0.0, 1.0) : 0.0;
          vec3 finalColor = mix(vec3(0.01, 0.012, 0.018), normalizedRefl, reflMix);

          gl_FragColor = vec4(finalColor, outAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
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

  // Deep void-black optical backing plate behind OLED so rounded corners stay light-tight
  const recessPlateMat = track(
    new THREE.MeshBasicMaterial({
      color: '#020305',
      toneMapped: false,
    }),
  );
  const recessPlateGeom = track(createRoundedRectPlaneGeometry(2.19, 1.49, 0.084));
  const recessPlateMesh = new THREE.Mesh(recessPlateGeom, recessPlateMat);
  recessPlateMesh.position.set(0, SCREEN_CENTER_Y, 0.231);
  consoleGroup.add(recessPlateMesh);

  // Recessed active OLED matrix slightly tucked under the chamfered bezel opening
  const screenGeom = track(createRoundedRectPlaneGeometry(2.16, 1.46, 0.078));
  const screenMesh = new THREE.Mesh(screenGeom, materials.screen);
  screenMesh.position.set(0, SCREEN_CENTER_Y, 0.2335);
  consoleGroup.add(screenMesh);
  registerInteractive(screenMesh, 'screen');

  // Real-time tilt-reactive optical sapphire cover glass (softbox glide, Fresnel, AR edge rim)
  const glassMat = createOpticalGlassMaterial(track);
  const glassGeom = track(createRoundedRectPlaneGeometry(2.152, 1.452, 0.074));
  const glassMesh = new THREE.Mesh(glassGeom, glassMat);
  glassMesh.position.set(0, SCREEN_CENTER_Y, 0.2375);
  consoleGroup.add(glassMesh);

  // Precision diamond-cut dark gunmetal inner micro-trim lip cradling the cover glass
  const trimShape = createRoundedRectShape(2.158, 1.458, 0.077);
  trimShape.holes.push(createRoundedRectHolePath(2.138, 1.438, 0.069));
  const trimGeom = track(
    new THREE.ExtrudeGeometry(trimShape, {
      depth: 0.004,
      bevelEnabled: false,
      curveSegments: 48,
    }),
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#232832',
      roughness: 0.18,
      metalness: 0.88,
    }),
  );
  const trimMesh = new THREE.Mesh(trimGeom, trimMat);
  trimMesh.position.set(0, SCREEN_CENTER_Y, 0.2342);
  consoleGroup.add(trimMesh);

  // Stepped anodized outer bezel with a real cutout opening and silky chamfered rim
  const bezelShape = createRoundedRectShape(2.24, 1.54, 0.098);
  bezelShape.holes.push(createRoundedRectHolePath(2.15, 1.45, 0.074));
  const bezelGeom = track(
    new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.005,
      bevelSegments: 5,
      curveSegments: 48,
    }),
  );
  const bezelMesh = new THREE.Mesh(bezelGeom, materials.bezel);
  bezelMesh.position.set(0, SCREEN_CENTER_Y, 0.221);
  consoleGroup.add(bezelMesh);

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
): { sideTopMotion: SideButtonMotionState; sideBotMotion: SideButtonMotionState } {
  // Dual independent protruding rounded side buttons on right (+X) edge that press inward along -X
  const powerBtnGeom = track(new RoundedBoxGeometry(0.11, 0.16, 0.13, 6, 0.048));
  const hitMat = track(
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const sideBtnHitGeom = track(new THREE.BoxGeometry(0.24, 0.22, 0.28));

  const sideTopGroup = new THREE.Group();
  sideTopGroup.position.set(1.29, -0.30, 0);
  const topPowerMesh = new THREE.Mesh(powerBtnGeom, materials.button);
  const topHitMesh = new THREE.Mesh(sideBtnHitGeom, hitMat);
  topHitMesh.position.set(0.05, 0, 0);
  sideTopGroup.add(topPowerMesh, topHitMesh);
  consoleGroup.add(sideTopGroup);
  registerInteractive(topPowerMesh, 'side-top');
  registerInteractive(topHitMesh, 'side-top');

  const sideBotGroup = new THREE.Group();
  sideBotGroup.position.set(1.29, -0.54, 0);
  const botPowerMesh = new THREE.Mesh(powerBtnGeom, materials.button);
  const botHitMesh = new THREE.Mesh(sideBtnHitGeom, hitMat);
  botHitMesh.position.set(0.05, 0, 0);
  sideBotGroup.add(botPowerMesh, botHitMesh);
  consoleGroup.add(sideBotGroup);
  registerInteractive(botPowerMesh, 'side-bottom');
  registerInteractive(botHitMesh, 'side-bottom');

  controlMotion.power = { target: sideBotGroup, restZ: 0, offsetZ: 0, velZ: 0 };

  return {
    sideTopMotion: { target: sideTopGroup, restX: 1.29, offsetX: 0, velX: 0 },
    sideBotMotion: { target: sideBotGroup, restX: 1.29, offsetX: 0, velX: 0 },
  };
}

function buildRotaryDial(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): { dialGroup: THREE.Group; sideWheelGroup: THREE.Group } {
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

  const wheelHitMat = track(
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const wheelHitMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.44, 0.44)),
    wheelHitMat,
  );
  wheelHitMesh.position.set(0.05, 0, 0);
  sideWheelGroup.add(wheelHitMesh);

  consoleGroup.add(sideWheelGroup);
  registerInteractive(sideWheelMesh, 'side-wheel');
  registerInteractive(sideRidges, 'side-wheel');
  registerInteractive(wheelHitMesh, 'side-wheel');

  controlMotion.dial = { target: dialGroup, restZ: 0.234, offsetZ: 0, velZ: 0 };
  return { dialGroup, sideWheelGroup };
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
  const { sideTopMotion, sideBotMotion } = buildPowerAndLed(
    consoleGroup,
    materials,
    track,
    registerInteractive,
    controlMotion,
  );
  const { dialGroup, sideWheelGroup } = buildRotaryDial(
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
    sideWheelGroup,
    sideTopMotion,
    sideBotMotion,
    glassMesh,
    usbPlugGroup,
    cableMesh,
    interactiveMeshes,
    raycastTargets,
    controlMotion,
  };
}
