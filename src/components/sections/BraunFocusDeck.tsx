import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FocusAreaId } from '../../types';
import { FOCUS_LENSES } from './AboutFocusExplorer';

interface BraunFocusDeckProps {
  selectedId: FocusAreaId;
  onSelectId: (id: FocusAreaId) => void;
}

const CARTRIDGE_CONFIG: Record<
  FocusAreaId,
  { color: string; hex: number; label: string }
> = {
  ai: { color: '#0D9488', hex: 0x0d9488, label: 'AI & AGENTS' },
  web: { color: '#2563EB', hex: 0x2563eb, label: 'FULL-STACK WEB' },
  systems: { color: '#EA580C', hex: 0xea580c, label: 'SYSTEMS & SECURITY' },
  graphics: { color: '#7C3AED', hex: 0x7c3aed, label: '3D & SIMULATION' },
};

function makeLabelTexture(
  text: string,
  bgColor: string,
  textColor = '#FFFFFF',
  width = 512,
  height = 128,
  fontSize = 34
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = textColor;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeOledTexture(label: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 20px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('ACTIVE FOCUS:', 24, 46);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '800 28px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(label, 24, 86);

    // Signal bars
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i > 10 ? '#FF4D1A' : accent;
      const barH = 16 + ((i * 7) % 18);
      ctx.fillRect(24 + i * 33, 138 - barH, 22, barH);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const BraunFocusDeck: React.FC<BraunFocusDeckProps> = ({
  selectedId,
  onSelectId,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedIdRef = useRef<FocusAreaId>(selectedId);
  const onSelectIdRef = useRef(onSelectId);
  const updateDeckRef = useRef<((id: FocusAreaId) => void) | null>(null);

  selectedIdRef.current = selectedId;
  onSelectIdRef.current = onSelectId;

  useEffect(() => {
    updateDeckRef.current?.(selectedId);
  }, [selectedId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 340;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0.15, 3.35, 5.15);
    camera.lookAt(0, 0.25, 0);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xfffbf2, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 2.0);
    keyLight.position.set(3.5, 6.2, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 3.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
    fillLight.position.set(-4.5, 3.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.55);
    rimLight.position.set(0, 3.0, -5.0);
    scene.add(rimLight);

    // Soft Shadow Catcher Floor
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.36;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Root Deck Group (for subtle mouse parallax)
    const deckRoot = new THREE.Group();
    scene.add(deckRoot);

    // Shared Materials
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0xeae5da,
      roughness: 0.42,
      metalness: 0.06,
    });
    const chassisFrontMat = new THREE.MeshStandardMaterial({
      color: 0xe0dad0,
      roughness: 0.45,
      metalness: 0.08,
    });
    const recessMat = new THREE.MeshStandardMaterial({
      color: 0x1b1d21,
      roughness: 0.72,
      metalness: 0.15,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      roughness: 0.24,
      metalness: 0.86,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      roughness: 0.35,
      metalness: 0.65,
    });

    // Main Chassis Base
    const baseBody = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.54, 2.55), chassisMat);
    baseBody.position.set(0, -0.08, 0);
    baseBody.castShadow = true;
    baseBody.receiveShadow = true;
    deckRoot.add(baseBody);

    // Angled Front Control Slope
    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.3, 0.92), chassisFrontMat);
    frontSlope.position.set(0, 0.08, 0.82);
    frontSlope.rotation.x = 0.22;
    frontSlope.castShadow = true;
    frontSlope.receiveShadow = true;
    deckRoot.add(frontSlope);

    // Left Cassette Bay Recess
    const slotRecess = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.24, 1.16), recessMat);
    slotRecess.position.set(-0.88, 0.11, -0.44);
    slotRecess.receiveShadow = true;
    deckRoot.add(slotRecess);

    // Glowing LED Strip inside Active Slot
    const slotLedMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x0d9488,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const slotLed = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.06), slotLedMat);
    slotLed.position.set(-0.88, 0.21, -0.1);
    deckRoot.add(slotLed);

    // Right Storage Tray Recess
    const trayRecess = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.26, 1.24), recessMat);
    trayRecess.position.set(0.88, 0.11, -0.44);
    trayRecess.receiveShadow = true;
    deckRoot.add(trayRecess);

    // BRAUN + EJECT Labels
    const ejectBtnGroup = new THREE.Group();
    const ejectBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.07, 24), metalMat);
    ejectBtn.position.set(-0.24, 0.21, 0.22);
    ejectBtn.castShadow = true;
    ejectBtn.userData = { action: 'eject' };
    ejectBtnGroup.add(ejectBtn);
    deckRoot.add(ejectBtnGroup);

    const brandTex = makeLabelTexture('BRAUN', '#EAE5DA', '#27272A', 256, 64, 34);
    const brandPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.105),
      new THREE.MeshBasicMaterial({ map: brandTex })
    );
    brandPlate.rotation.x = -Math.PI / 2;
    brandPlate.position.set(-1.38, 0.2, 0.22);
    deckRoot.add(brandPlate);

    // Front Panel: 2 Rotary Knobs + Toggle Switches
    const knob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.16, 28), metalMat);
    knob1.position.set(-1.38, 0.26, 0.88);
    knob1.rotation.x = 0.22;
    knob1.castShadow = true;
    deckRoot.add(knob1);

    const knob2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 24), metalMat);
    knob2.position.set(-0.98, 0.25, 0.92);
    knob2.rotation.x = 0.22;
    knob2.castShadow = true;
    deckRoot.add(knob2);

    [-0.64, -0.46].forEach((tx) => {
      const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.11, 12), darkMetalMat);
      sw.position.set(tx, 0.27, 0.72);
      sw.rotation.x = 0.35;
      deckRoot.add(sw);
    });

    // Front Panel: Instruction Plaque
    const plaqueTex = makeLabelTexture(
      'CLICK CARTRIDGE TO LOAD',
      '#F5F2EB',
      '#3F3F46',
      384,
      96,
      24
    );
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.22),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(-0.56, 0.235, 1.01);
    plaque.rotation.x = -Math.PI / 2 + 0.22;
    deckRoot.add(plaque);

    // Front Panel: OLED Screen
    const oledMat = new THREE.MeshBasicMaterial({
      map: makeOledTexture(CARTRIDGE_CONFIG[selectedId].label, CARTRIDGE_CONFIG[selectedId].color),
    });
    const oledFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.38), recessMat);
    oledFrame.position.set(0.66, 0.26, 0.74);
    oledFrame.rotation.x = 0.22;
    deckRoot.add(oledFrame);

    const oledScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.31), oledMat);
    oledScreen.position.set(0.66, 0.292, 0.74);
    oledScreen.rotation.x = -Math.PI / 2 + 0.22;
    deckRoot.add(oledScreen);

    // Front Panel: 5 Tactile Transport Buttons
    const transportActions = ['prev', 'play', 'stop', 'next', 'eject'] as const;
    const transportKeys: THREE.Mesh[] = [];
    transportActions.forEach((act, idx) => {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), chassisMat);
      key.position.set(0.24 + idx * 0.21, 0.22, 1.03);
      key.rotation.x = 0.22;
      key.castShadow = true;
      key.userData = { action: act };
      transportKeys.push(key);
      deckRoot.add(key);
    });

    // Vertical Fader Slider on Right
    const faderSlot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.44), recessMat);
    faderSlot.position.set(1.52, 0.24, 0.86);
    faderSlot.rotation.x = 0.22;
    deckRoot.add(faderSlot);

    const faderThumb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.1), metalMat);
    faderThumb.position.set(1.52, 0.27, 0.86);
    faderThumb.rotation.x = 0.22;
    faderThumb.castShadow = true;
    deckRoot.add(faderThumb);

    // Build 4 Interactive 3D Cassettes
    const cassetteMeshes: Record<FocusAreaId, THREE.Group> = {} as Record<
      FocusAreaId,
      THREE.Group
    >;
    const cassetteSpools: THREE.Mesh[] = [];
    const clickableTargets: THREE.Object3D[] = [ejectBtn, ...transportKeys];

    FOCUS_LENSES.forEach((lens) => {
      const cfg = CARTRIDGE_CONFIG[lens.id];
      const group = new THREE.Group();
      group.userData = { lensId: lens.id };

      const shellMat = new THREE.MeshStandardMaterial({
        color: cfg.hex,
        roughness: 0.36,
        metalness: 0.08,
      });

      const shell = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.78, 0.16), shellMat);
      shell.castShadow = true;
      shell.receiveShadow = true;
      shell.userData = { lensId: lens.id };
      group.add(shell);

      // Front Sticker Label
      const stickerTex = makeLabelTexture(cfg.label, '#F8FAFC', '#111827', 512, 112, 34);
      const sticker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.08, 0.22),
        new THREE.MeshBasicMaterial({ map: stickerTex })
      );
      sticker.position.set(0, 0.2, 0.082);
      sticker.userData = { lensId: lens.id };
      group.add(sticker);

      // Top Edge Spine Label (visible when stacked in tray!)
      const topStickerTex = makeLabelTexture(cfg.label, cfg.color, '#FFFFFF', 512, 96, 36);
      const topSticker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.14),
        new THREE.MeshBasicMaterial({ map: topStickerTex })
      );
      topSticker.rotation.x = -Math.PI / 2;
      topSticker.position.set(0, 0.392, 0);
      topSticker.userData = { lensId: lens.id };
      group.add(topSticker);

      // Dark Tape Window + 2 Spools
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.03), recessMat);
      win.position.set(0, -0.08, 0.075);
      win.userData = { lensId: lens.id };
      group.add(win);

      [-0.22, 0.22].forEach((sx) => {
        const spool = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14),
          metalMat
        );
        spool.rotation.x = Math.PI / 2;
        spool.position.set(sx, -0.08, 0.08);
        cassetteSpools.push(spool);
        group.add(spool);
      });

      clickableTargets.push(shell, sticker, topSticker, win);
      cassetteMeshes[lens.id] = group;
      deckRoot.add(group);
    });

    // Target transforms for Active Slot vs 3 Tray Slots
    const targetPositions: Record<FocusAreaId, THREE.Vector3> = {
      ai: new THREE.Vector3(),
      web: new THREE.Vector3(),
      systems: new THREE.Vector3(),
      graphics: new THREE.Vector3(),
    };
    const targetRotations: Record<FocusAreaId, THREE.Euler> = {
      ai: new THREE.Euler(),
      web: new THREE.Euler(),
      systems: new THREE.Euler(),
      graphics: new THREE.Euler(),
    };

    let hoveredLensId: FocusAreaId | null = null;
    let isPlaying = true;

    const assignTargets = (activeId: FocusAreaId) => {
      const cfg = CARTRIDGE_CONFIG[activeId];
      slotLedMat.color.setHex(cfg.hex);
      slotLedMat.emissive.setHex(cfg.hex);
      oledMat.map?.dispose();
      oledMat.map = makeOledTexture(cfg.label, cfg.color);
      oledMat.needsUpdate = true;

      const idx = FOCUS_LENSES.findIndex((l) => l.id === activeId);
      faderThumb.position.z = 1.0 - idx * 0.1;

      const tray = FOCUS_LENSES.filter((l) => l.id !== activeId);

      FOCUS_LENSES.forEach((lens) => {
        if (lens.id === activeId) {
          targetPositions[lens.id].set(-0.88, 0.56, -0.44);
          targetRotations[lens.id].set(-0.18, 0, 0);
        } else {
          const tIdx = tray.findIndex((t) => t.id === lens.id);
          // Stack back-to-front in the right recessed tray
          targetPositions[lens.id].set(
            0.88,
            0.35 + (2 - tIdx) * 0.03,
            -0.72 + tIdx * 0.28
          );
          targetRotations[lens.id].set(-0.34, 0, 0);
        }
      });
    };

    // Initialize positions immediately
    assignTargets(selectedIdRef.current);
    FOCUS_LENSES.forEach((lens) => {
      cassetteMeshes[lens.id].position.copy(targetPositions[lens.id]);
      cassetteMeshes[lens.id].rotation.copy(targetRotations[lens.id]);
    });

    updateDeckRef.current = (newId: FocusAreaId) => {
      assignTargets(newId);
    };

    // Raycaster & Pointer Parallax
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let targetTiltX = 0;
    let targetTiltY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      targetTiltY = pointer.x * 0.07;
      targetTiltX = -pointer.y * 0.05;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableTargets, false);
      let nextHover: FocusAreaId | null = null;
      let hasAction = false;
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.lensId && data.lensId !== selectedIdRef.current) {
          nextHover = data.lensId as FocusAreaId;
        }
        if (data.action) {
          hasAction = true;
        }
      }
      hoveredLensId = nextHover;
      renderer.domElement.style.cursor = nextHover || hasAction ? 'pointer' : 'default';
    };

    const handlePointerLeave = () => {
      hoveredLensId = null;
      targetTiltX = 0;
      targetTiltY = 0;
      renderer.domElement.style.cursor = 'default';
    };

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableTargets, false);
      if (hits.length === 0) return;

      const data = hits[0].object.userData;
      if (data.lensId && data.lensId !== selectedIdRef.current) {
        onSelectIdRef.current(data.lensId as FocusAreaId);
      } else if (data.action === 'eject' || data.action === 'next') {
        const idx = FOCUS_LENSES.findIndex((l) => l.id === selectedIdRef.current);
        const nextIdx = (idx + 1) % FOCUS_LENSES.length;
        onSelectIdRef.current(FOCUS_LENSES[nextIdx].id);
      } else if (data.action === 'prev') {
        const idx = FOCUS_LENSES.findIndex((l) => l.id === selectedIdRef.current);
        const prevIdx = (idx - 1 + FOCUS_LENSES.length) % FOCUS_LENSES.length;
        onSelectIdRef.current(FOCUS_LENSES[prevIdx].id);
      } else if (data.action === 'play') {
        isPlaying = !isPlaying;
      } else if (data.action === 'stop') {
        isPlaying = false;
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (!reducedMotion) {
        deckRoot.rotation.x += (targetTiltX - deckRoot.rotation.x) * 0.08;
        deckRoot.rotation.y += (targetTiltY - deckRoot.rotation.y) * 0.08;
      }

      FOCUS_LENSES.forEach((lens) => {
        const mesh = cassetteMeshes[lens.id];
        const targetPos = targetPositions[lens.id].clone();
        if (hoveredLensId === lens.id) {
          targetPos.y += 0.12;
        }
        const lerpAlpha = reducedMotion ? 1 : 0.14;
        mesh.position.lerp(targetPos, lerpAlpha);
        mesh.rotation.x += (targetRotations[lens.id].x - mesh.rotation.x) * lerpAlpha;
      });

      if (isPlaying && !reducedMotion) {
        cassetteSpools.forEach((sp) => {
          sp.rotation.y += 0.03;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="braun-3d-wrapper">
      <div
        ref={mountRef}
        className="braun-3d-canvas-host"
        role="img"
        aria-label="Interactive 3D Braun Focus Cassette Deck — click any cartridge in the tray to load"
      />
      <div className="braun-3d-quickbar" role="group" aria-label="Quick cartridge switcher">
        {FOCUS_LENSES.map((lens) => {
          const isSelected = lens.id === selectedId;
          const cfg = CARTRIDGE_CONFIG[lens.id];
          return (
            <button
              key={lens.id}
              type="button"
              onClick={() => onSelectId(lens.id)}
              className={`braun-3d-chip ${isSelected ? 'is-active' : ''}`}
              style={{ '--chip-color': cfg.color } as React.CSSProperties}
            >
              {lens.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
