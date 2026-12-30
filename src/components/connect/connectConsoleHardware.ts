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

function createMicroGrainTexture(
  track: TrackDisposable,
  repeatX: number,
  repeatY: number,
  contrast = 28,
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    let seed = 0x9e3779b9;
    const nextRand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < data.length; i += 4) {
      const fine = (nextRand() - 0.5) * contrast;
      const micro = (nextRand() - 0.5) * (contrast * 0.45);
      const v = Math.max(0, Math.min(255, Math.round(128 + fine + micro)));
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createRearEngravingTexture(track: TrackDisposable): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 340);

    // Subtle hairline border inset
    ctx.strokeStyle = 'rgba(20, 20, 24, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(22, 22, 468, 296, 18);
    ctx.stroke();

    // Model serial badge
    ctx.fillStyle = 'rgba(20, 20, 24, 0.56)';
    ctx.font = "800 28px 'JetBrains Mono', monospace";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('KS-04', 48, 72);

    ctx.fillStyle = 'rgba(20, 20, 24, 0.34)';
    ctx.font = "700 15px 'JetBrains Mono', monospace";
    ctx.fillText('POCKET CONNECT CONSOLE', 48, 104);

    // Orange accent dot mark
    ctx.fillStyle = '#FF4D1A';
    ctx.beginPath();
    ctx.arc(446, 72, 9, 0, Math.PI * 2);
    ctx.fill();

    // Mid divider
    ctx.fillStyle = 'rgba(20, 20, 24, 0.16)';
    ctx.fillRect(48, 134, 416, 2);

    // Technical spec rows
    ctx.fillStyle = 'rgba(20, 20, 24, 0.42)';
    ctx.font = "700 14px 'JetBrains Mono', monospace";
    ctx.fillText('ENGINEERED BY SIDDARTHA KAILASA', 48, 170);
    ctx.fillText('INPUT: 5V DC 1.0A  //  USB-C SERIAL', 48, 198);
    ctx.fillText('DISPLAY: 4:3 ACTIVE MATRIX OLED', 48, 226);

    // Minimal regulatory / batch footer
    ctx.fillStyle = 'rgba(20, 20, 24, 0.30)';
    ctx.font = "700 13px 'JetBrains Mono', monospace";
    ctx.fillText('SN KS-04-IND', 48, 278);

    ctx.textAlign = 'right';
    ctx.fillText('REV 4.2 · CE · FC', 464, 278);
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createDomedScrewGeometry(
  track: TrackDisposable,
  radius = 0.052,
  height = 0.012,
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius, height * 0.35),
    new THREE.Vector2(radius * 0.9, height * 0.72),
    new THREE.Vector2(radius * 0.65, height * 0.92),
    new THREE.Vector2(radius * 0.32, height * 0.99),
    new THREE.Vector2(0, height),
  ];
  const geom = track(new THREE.LatheGeometry(pts, 28));
  geom.computeVertexNormals();
  return geom;
}

export function createConsoleMaterials(): ConsoleMaterials {
  return {
    chassis: new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.36,
      metalness: 0.02,
    }),
    bezel: new THREE.MeshStandardMaterial({
      color: '#0D0F14',
      roughness: 0.22,
      metalness: 0.42,
    }),
    recess: new THREE.MeshStandardMaterial({
      color: '#111319',
      roughness: 0.62,
      metalness: 0.08,
    }),
    button: new THREE.MeshStandardMaterial({
      color: '#1A1C22',
      roughness: 0.38,
      metalness: 0.14,
    }),
    okButton: new THREE.MeshStandardMaterial({
      color: '#2B303D',
      roughness: 0.34,
      metalness: 0.22,
    }),
    dial: new THREE.MeshStandardMaterial({
      color: '#181A20',
      roughness: 0.3,
      metalness: 0.34,
    }),
    dialCap: new THREE.MeshStandardMaterial({
      color: '#1D2027',
      roughness: 0.34,
      metalness: 0.42,
    }),
    dialNotch: new THREE.MeshStandardMaterial({
      color: '#FF4D1A',
      emissive: '#FF4D1A',
      emissiveIntensity: 0.35,
      roughness: 0.24,
      metalness: 0.12,
    }),
    led: new THREE.MeshStandardMaterial({
      color: '#1E293B',
      emissive: '#334155',
      emissiveIntensity: 0.2,
      roughness: 0.18,
      metalness: 0.08,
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
      metalness: 0.08,
    }),
    cableCollar: new THREE.MeshStandardMaterial({
      color: '#181A20',
      roughness: 0.42,
      metalness: 0.16,
    }),
    cable: new THREE.MeshStandardMaterial({
      color: '#141414',
      roughness: 0.4,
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
    '#FFFFFF',
    isMobile ? '#E4E7EE' : '#DCE1EA',
    isMobile ? 1.45 : 0.96,
  );
  const keyLight = new THREE.DirectionalLight('#FFFFFF', isMobile ? 1.62 : 1.56);
  keyLight.position.set(2.8, 4.1, 5.2);

  // Crisp cool-white upper-left kicker to highlight beveled screen trim, keycaps, and rotary dial
  const kickerLight = new THREE.DirectionalLight('#F5F8FF', isMobile ? 0.6 : 0.68);
  kickerLight.position.set(-3.4, 3.4, 3.2);

  // Clean neutral-white rim light separating the rear and side silhouettes
  const rimLight = new THREE.DirectionalLight('#F8FAFC', isMobile ? 0.85 : 0.78);
  rimLight.position.set(-3.6, 2.2, -2.8);

  // Bright neutral lower fill so the white chassis stays pure white without brown/orange muddiness
  const fillLight = new THREE.DirectionalLight('#FFFFFF', isMobile ? 0.65 : 0.5);
  fillLight.position.set(0.8, -3.0, 3.0);

  scene.add(hemiLight, keyLight, kickerLight, rimLight, fillLight);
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
  const nextGeometry = new THREE.TubeGeometry(curve, 18, 0.048, 10, false);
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
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 17;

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
  tex.anisotropy = 8;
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
  tex.anisotropy = 8;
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

          // Keep glass reflections super clean and ultra-low when display is powered on so OLED text stays razor-sharp
          float activeScale = mix(1.0, 0.09, clamp(uActive, 0.0, 1.0));
          float darkAlpha = (vignette + sealLine * 0.32) * mix(1.0, 0.05, clamp(uActive, 0.0, 1.0));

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
  const chassisGeom = track(new RoundedBoxGeometry(2.56, 2.76, 0.46, 10, 0.28));
  const chassisMesh = new THREE.Mesh(chassisGeom, materials.chassis);
  consoleGroup.add(chassisMesh);
  registerInteractive(chassisMesh, 'body');

  // Engineered rear face: clean recessed plate + laser-etched serial badge + 4 stainless screws
  const rearSeamGeom = track(new RoundedBoxGeometry(1.80, 1.20, 0.012, 4, 0.06));
  const rearSeamMesh = new THREE.Mesh(rearSeamGeom, materials.recess);
  rearSeamMesh.position.set(0, -0.14, -0.2295);
  consoleGroup.add(rearSeamMesh);

  const rearEngravingMat = track(
    new THREE.MeshStandardMaterial({
      map: createRearEngravingTexture(track),
      transparent: true,
      roughness: 0.6,
      metalness: 0.06,
      depthWrite: false,
    }),
  );
  const rearEngravingMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.66, 1.1)),
    rearEngravingMat,
  );
  rearEngravingMesh.rotation.y = Math.PI;
  rearEngravingMesh.position.set(0, -0.14, -0.2362);
  consoleGroup.add(rearEngravingMesh);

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

  // Precision diamond-cut dark gunmetal inner micro-trim lip with real micro-bevel catching studio rim light
  const trimShape = createRoundedRectShape(2.158, 1.458, 0.077);
  trimShape.holes.push(createRoundedRectHolePath(2.138, 1.438, 0.069));
  const trimGeom = track(
    new THREE.ExtrudeGeometry(trimShape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.0024,
      bevelSize: 0.0018,
      bevelSegments: 3,
      curveSegments: 48,
    }),
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2B313D',
      roughness: 0.16,
      metalness: 0.9,
    }),
  );
  const trimMesh = new THREE.Mesh(trimGeom, trimMat);
  trimMesh.position.set(0, SCREEN_CENTER_Y, 0.2338);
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

  // Domed countersunk stainless Phillips screws seated cleanly in chamfered recesses (front + rear)
  const screwMat = track(
    new THREE.MeshStandardMaterial({
      color: '#B5B8BE',
      roughness: 0.24,
      metalness: 0.82,
    }),
  );
  const screwRecessGeom = track(new THREE.CylinderGeometry(0.06, 0.056, 0.004, 28));
  const screwGeom = createDomedScrewGeometry(track, 0.051, 0.01);
  const screwSlotGeom = track(new THREE.BoxGeometry(0.05, 0.011, 0.004));

  const placeScrew = (sx: number, sy: number, faceDir: 1 | -1) => {
    const screwGroup = new THREE.Group();
    screwGroup.position.set(sx, sy, faceDir * 0.2292);
    if (faceDir === -1) {
      screwGroup.rotation.y = Math.PI;
    }

    const recess = new THREE.Mesh(screwRecessGeom, materials.detail);
    recess.rotation.x = Math.PI / 2;

    const screw = new THREE.Mesh(screwGeom, screwMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.z = -0.0005;

    const slotH = new THREE.Mesh(screwSlotGeom, materials.detail);
    slotH.position.z = 0.0082;
    const slotV = new THREE.Mesh(screwSlotGeom, materials.detail);
    slotV.rotation.z = Math.PI / 2;
    slotV.position.z = 0.0082;

    screwGroup.add(recess, screw, slotH, slotV);
    consoleGroup.add(screwGroup);
  };

  placeScrew(-1.02, -1.16, 1);
  placeScrew(1.02, -1.16, 1);
  // 4 matching recessed stainless fasteners on the rear housing
  placeScrew(-0.96, 1.04, -1);
  placeScrew(0.96, 1.04, -1);
  placeScrew(-0.96, -1.04, -1);
  placeScrew(0.96, -1.04, -1);

  // Top-right side speaker vent slots (+X edge): 4 razor-clean flush dark acoustic slits
  const sideVentGeom = track(new THREE.BoxGeometry(0.0035, 0.02, 0.098));
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(sideVentGeom, materials.detail);
    vent.rotation.x = 0.14;
    vent.position.set(1.2792, 0.72 + i * 0.078, 0);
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
  // Crisp machined two-stage cylinder keycaps (hard planar top + sharp 45deg micro-chamfer rim, zero blobby shading)
  const btnBodyGeom = track(new THREE.CylinderGeometry(0.111, 0.114, 0.056, 48));
  const btnCrownGeom = track(new THREE.CylinderGeometry(0.104, 0.111, 0.006, 48));
  const wellCavityGeom = track(new THREE.CircleGeometry(0.118, 40));
  const iconPlaneGeom = track(new THREE.PlaneGeometry(0.132, 0.132));

  const wellRimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#E6E8EC',
      roughness: 0.45,
      metalness: 0.1,
    }),
  );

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
    // Crisp flush recessed socket shadow ring beneath each keycap
    const wellCavity = new THREE.Mesh(wellCavityGeom, materials.detail);
    wellCavity.position.set(spec.x, DPAD_CENTER_Y, 0.2305);
    consoleGroup.add(wellCavity);

    const btnGroup = new THREE.Group();
    btnGroup.position.set(spec.x, DPAD_CENTER_Y, 0.248);

    const btnMesh = new THREE.Mesh(btnBodyGeom, materials.button);
    btnMesh.rotation.x = Math.PI / 2;

    const btnCrownMesh = new THREE.Mesh(btnCrownGeom, materials.button);
    btnCrownMesh.rotation.x = Math.PI / 2;
    btnCrownMesh.position.z = 0.031;

    // Crisp bright silkscreen legend seated dead-flush on the flat machined top crown
    const iconMat = track(
      new THREE.MeshBasicMaterial({
        map: createButtonIconTexture(spec.symbol, track),
        transparent: true,
        toneMapped: false,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    const iconMesh = new THREE.Mesh(iconPlaneGeom, iconMat);
    iconMesh.position.z = 0.0345;

    btnGroup.add(btnMesh, btnCrownMesh, iconMesh);
    consoleGroup.add(btnGroup);
    registerInteractive(btnMesh, spec.key);
    registerInteractive(btnCrownMesh, spec.key);
    registerInteractive(iconMesh, spec.key);
    controlMotion[spec.key] = { target: btnGroup, restZ: 0.248, offsetZ: 0, velZ: 0 };
  });

  // 3 razor-sharp CNC-milled horizontal speaker slots with clean recessed chamfers (zero Z-fighting)
  const speakerRimShape = createRoundedRectShape(0.482, 0.036, 0.018);
  speakerRimShape.holes.push(createRoundedRectHolePath(0.464, 0.022, 0.011));
  const speakerRimGeom = track(
    new THREE.ExtrudeGeometry(speakerRimShape, {
      depth: 0.0022,
      bevelEnabled: false,
      curveSegments: 24,
    }),
  );
  const speakerSlotGeom = track(
    new THREE.ExtrudeGeometry(createRoundedRectShape(0.468, 0.024, 0.012), {
      depth: 0.0032,
      bevelEnabled: true,
      bevelThickness: 0.001,
      bevelSize: 0.001,
      bevelSegments: 2,
      curveSegments: 24,
    }),
  );
  for (let i = 0; i < 3; i++) {
    const sy = -0.78 - i * 0.075;
    const slitRim = new THREE.Mesh(speakerRimGeom, wellRimMat);
    slitRim.position.set(-0.66, sy, 0.2302);
    const slit = new THREE.Mesh(speakerSlotGeom, materials.detail);
    slit.position.set(-0.66, sy, 0.2298);
    consoleGroup.add(slitRim, slit);
  }

  // Lit silkscreen smiley badge + flush '+' detail beside speaker slits
  const smileyMat = track(
    new THREE.MeshStandardMaterial({
      map: createSmileyTexture(track),
      transparent: true,
      roughness: 0.56,
      metalness: 0.04,
      depthWrite: false,
    }),
  );
  const smileyGeom = track(new THREE.PlaneGeometry(0.14, 0.14));
  const smileyMesh = new THREE.Mesh(smileyGeom, smileyMat);
  smileyMesh.position.set(-0.24, -0.87, 0.2315);
  consoleGroup.add(smileyMesh);

  const plusGeom = track(new THREE.BoxGeometry(0.048, 0.014, 0.003));
  const plusH = new THREE.Mesh(plusGeom, materials.detail);
  plusH.position.set(-0.11, -0.85, 0.2308);
  const plusV = new THREE.Mesh(plusGeom, materials.detail);
  plusV.rotation.z = Math.PI / 2;
  plusV.position.set(-0.11, -0.85, 0.2308);
  consoleGroup.add(plusH, plusV);
}

function buildPowerAndLed(
  consoleGroup: THREE.Group,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  registerInteractive: RegisterInteractive,
  controlMotion: Record<PressableControlKey, ControlMotionState>,
): { sideTopMotion: SideButtonMotionState; sideBotMotion: SideButtonMotionState } {
  // Dual crisp machined mechanical side switches on right (+X) edge
  const powerBtnGeom = track(new RoundedBoxGeometry(0.11, 0.16, 0.13, 4, 0.026));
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
  // Subtle flush dark recessed shadow socket beneath the rotary knob
  const dialWellCavityGeom = track(new THREE.CircleGeometry(0.332, 64));
  const dialWellCavity = new THREE.Mesh(dialWellCavityGeom, materials.detail);
  dialWellCavity.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.2305);
  consoleGroup.add(dialWellCavity);

  const dialGroup = new THREE.Group();
  dialGroup.position.set(DIAL_CENTER_X, DIAL_CENTER_Y, 0.234);
  consoleGroup.add(dialGroup);

  // Clean precision-machined 64-segment chamfered satin rotary knob (Braun / Teenage Engineering style)
  const knobPts: THREE.Vector2[] = [
    new THREE.Vector2(0, -0.055),
    new THREE.Vector2(0.324, -0.055),
    new THREE.Vector2(0.315, -0.044),
    new THREE.Vector2(0.312, 0.038),
    new THREE.Vector2(0.305, 0.049),
    new THREE.Vector2(0.292, 0.055),
    new THREE.Vector2(0.274, 0.054),
    new THREE.Vector2(0.21, 0.0518),
    new THREE.Vector2(0.11, 0.0504),
    new THREE.Vector2(0, 0.05),
  ];
  const dialBodyGeom = track(new THREE.LatheGeometry(knobPts, 64));
  dialBodyGeom.computeVertexNormals();
  const dialBodyMesh = new THREE.Mesh(dialBodyGeom, materials.dial);
  dialBodyMesh.rotation.x = Math.PI / 2;
  dialBodyMesh.position.z = 0.05;

  // Single ultra-crisp warm-white indicator dash inlaid flush at 12 o'clock
  const dialMarkMat = track(
    new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      toneMapped: false,
    }),
  );
  const dialMarkSlot = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.031, 0.114, 0.004, 2, 0.011)),
    materials.detail,
  );
  dialMarkSlot.position.set(0, 0.174, 0.102);

  const dialMarkGeom = track(new RoundedBoxGeometry(0.023, 0.104, 0.005, 3, 0.01));
  const dialMarkMesh = new THREE.Mesh(dialMarkGeom, dialMarkMat);
  dialMarkMesh.position.set(0, 0.174, 0.1038);

  dialGroup.add(dialBodyMesh, dialMarkSlot, dialMarkMesh);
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

  // Precision chamfered black scroll wheel on +X edge with sleek low-profile machined traction bars
  const sideWheelGroup = new THREE.Group();
  sideWheelGroup.position.set(1.31, 0.08, 0);
  const wheelPts: THREE.Vector2[] = [
    new THREE.Vector2(0, -0.059),
    new THREE.Vector2(0.17, -0.059),
    new THREE.Vector2(0.184, -0.045),
    new THREE.Vector2(0.184, 0.045),
    new THREE.Vector2(0.17, 0.059),
    new THREE.Vector2(0, 0.059),
  ];
  const sideWheelGeom = track(new THREE.LatheGeometry(wheelPts, 48));
  sideWheelGeom.computeVertexNormals();
  const sideWheelMesh = new THREE.Mesh(sideWheelGeom, materials.dial);
  sideWheelMesh.rotation.z = Math.PI / 2;
  sideWheelGroup.add(sideWheelMesh);

  // 18 sleek low-profile horizontal traction ridges cleanly spanning the wheel rim
  const ridgeGeom = track(new THREE.BoxGeometry(0.098, 0.01, 0.009));
  const ridgeCount = 18;
  const sideRidges = track(
    new THREE.InstancedMesh(ridgeGeom, materials.detail, ridgeCount),
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ridgeCount; i++) {
    const angle = (i / ridgeCount) * Math.PI * 2;
    dummy.position.set(0, Math.cos(angle) * 0.182, Math.sin(angle) * 0.182);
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
  // Recessed brushed-metal oval USB-C port with clean dark cavity + subtle recessed contact tongue
  const usbRimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#D8DCE3',
      roughness: 0.22,
      metalness: 0.78,
    }),
  );
  const usbRimGeom = track(new RoundedBoxGeometry(0.38, 0.024, 0.148, 5, 0.055));
  const usbRimMesh = new THREE.Mesh(usbRimGeom, usbRimMat);
  usbRimMesh.position.set(0, -1.372, 0);
  const usbPortGeom = track(new RoundedBoxGeometry(0.25, 0.026, 0.042, 4, 0.014));
  const usbPortMesh = new THREE.Mesh(usbPortGeom, materials.detail);
  usbPortMesh.position.set(0, -1.376, 0);
  const usbTongueGeom = track(new RoundedBoxGeometry(0.16, 0.008, 0.01, 2, 0.003));
  const usbTongueMesh = new THREE.Mesh(usbTongueGeom, usbRimMat);
  usbTongueMesh.position.set(0, -1.386, 0);
  consoleGroup.add(usbRimMesh, usbPortMesh, usbTongueMesh);

  const usbPlugGroup = new THREE.Group();
  // Real brushed-steel USB-C male shield tip: hides cleanly inside port when plugged, visible while unplugging
  const usbTipGeom = track(new RoundedBoxGeometry(0.22, 0.068, 0.064, 4, 0.022));
  const usbTipMesh = new THREE.Mesh(usbTipGeom, usbRimMat);
  usbTipMesh.position.set(0, -1.335, 0);

  const usbCollarGeom = track(new RoundedBoxGeometry(0.42, 0.26, 0.19, 6, 0.055));
  const usbCollarMesh = new THREE.Mesh(usbCollarGeom, materials.cableCollar);
  usbCollarMesh.position.set(0, -1.49, 0);

  const plugSmileyMat = track(
    new THREE.MeshBasicMaterial({
      map: createSmileyTexture(track, '#FFFFFF'),
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  const plugSmileyMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.14, 0.14)),
    plugSmileyMat,
  );
  plugSmileyMesh.position.set(-0.02, -1.49, 0.097);

  const plugPlusMat = track(
    new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      toneMapped: false,
    }),
  );
  const plugPlusGeom = track(new THREE.BoxGeometry(0.038, 0.011, 0.004));
  const plugPlusH = new THREE.Mesh(plugPlusGeom, plugPlusMat);
  plugPlusH.position.set(0.09, -1.47, 0.097);
  const plugPlusV = new THREE.Mesh(plugPlusGeom, plugPlusMat);
  plugPlusV.rotation.z = Math.PI / 2;
  plugPlusV.position.set(0.09, -1.47, 0.097);

  // Smooth tapered molded strain-relief boot with two clean micro-chamfered flex bands
  const bootPts: THREE.Vector2[] = [
    new THREE.Vector2(0.049, -0.078),
    new THREE.Vector2(0.052, -0.074),
    new THREE.Vector2(0.058, -0.042),
    new THREE.Vector2(0.055, -0.038),
    new THREE.Vector2(0.055, -0.032),
    new THREE.Vector2(0.062, -0.028),
    new THREE.Vector2(0.072, 0.004),
    new THREE.Vector2(0.069, 0.008),
    new THREE.Vector2(0.069, 0.014),
    new THREE.Vector2(0.077, 0.018),
    new THREE.Vector2(0.088, 0.068),
    new THREE.Vector2(0.088, 0.076),
    new THREE.Vector2(0, 0.076),
  ];
  const usbBootGeom = track(new THREE.LatheGeometry(bootPts, 36));
  usbBootGeom.computeVertexNormals();
  const usbBootMesh = new THREE.Mesh(usbBootGeom, materials.cableCollar);
  usbBootMesh.position.set(0, -1.67, 0);

  usbPlugGroup.add(
    usbTipMesh,
    usbCollarMesh,
    plugSmileyMesh,
    plugPlusH,
    plugPlusV,
    usbBootMesh,
  );
  consoleGroup.add(usbPlugGroup);

  const initialCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.48, 0),
    new THREE.Vector3(0, -1.8, 0),
    new THREE.Vector3(0, CABLE_BOTTOM_ANCHOR_Y, 0),
  ]);
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(initialCurve, 18, 0.048, 10, false),
    materials.cable,
  );
  scene.add(cableMesh);
  return { usbPlugGroup, cableMesh };
}

export function buildConsoleHardwareRig(
  scene: THREE.Scene,
  materials: ConsoleMaterials,
  track: TrackDisposable,
  isMobile = false,
): HardwareRig {
  // Attach subtle 128x128 micro-grain tactile PBR maps on desktop (skip on touch GPUs for 60fps fluidity)
  if (!isMobile) {
    const chassisGrain = createMicroGrainTexture(track, 6, 6, 16);
    materials.chassis.bumpMap = chassisGrain;
    materials.chassis.bumpScale = 0.0014;
    materials.chassis.needsUpdate = true;

    const tactileGrain = createMicroGrainTexture(track, 4, 4, 22);
    materials.button.bumpMap = tactileGrain;
    materials.button.bumpScale = 0.0018;
    materials.button.needsUpdate = true;

    materials.dial.bumpMap = tactileGrain;
    materials.dial.bumpScale = 0.0014;
    materials.dial.needsUpdate = true;

    materials.cableCollar.bumpMap = tactileGrain;
    materials.cableCollar.bumpScale = 0.0016;
    materials.cableCollar.needsUpdate = true;
  }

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
