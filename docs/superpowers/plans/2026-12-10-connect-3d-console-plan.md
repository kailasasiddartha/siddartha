# Connect Section 3D Handheld Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static `#connect` CTA stage with a lazy-loaded, interactive 3D WebGL handheld console (`three`) featuring standby/boot/`"Get in touch"` screen states, clickable 3D hardware controls (power button, D-pad + OK, face-mounted rotary dial, bottom cable), drag-to-tilt spring physics, light/dark theme parity, `"Discuss Build"` auto-boot handoff, and full DOM/no-WebGL accessibility fallbacks.

**Architecture:** Pure state transitions, `mailto:` draft generation, `1024×768` OLED `CanvasTexture` drawing, and UV hit-testing live in a testable pure module (`connectConsoleModel.ts`). A lazy-loaded Three.js component (`ConnectConsole3D.tsx`) mounts the procedural square-portrait 3D handheld hardware, manages raycasting/pointer-spring physics/theme materials/disposal, and notifies `ConnectSection.tsx`, which owns shared topic, power, `"Discuss Build"` hint, clipboard, and fallback DOM controls.

**Architecture Diagram:**

```mermaid
graph TD
    App["App.tsx (theme, connectHint)"] --> ConnectSection["ConnectSection.tsx (lifted state, DOM strip, ErrorBoundary)"]
    ConnectSection -->|lazy + Suspense| ConnectConsole3D["ConnectConsole3D.tsx (Three.js scene, raycaster, spring drag)"]
    ConnectSection --> Model["connectConsoleModel.ts (state, mailto, hitTestScreenUv, renderConsoleScreen)"]
    ConnectConsole3D --> Model
    ConnectSection -->|WebGL unavailable or error| Fallback["Static Fallback Card (same synced topic & action pills)"]
```

**Tech Stack:** React 18.3, TypeScript 5.4, Vite 5.3, `three` + `@types/three` (`RoundedBoxGeometry`, `RoomEnvironment`, `PMREMGenerator`), `lucide-react`, `bun test`.

**Spec:** [2026-12-10-connect-3d-console-design.md](file:///d:/projects/protfolio/docs/superpowers/specs/2026-12-10-connect-3d-console-design.md)

## Global Constraints

- Only add `three` and `@types/three` as new dependencies (no React Three Fiber, drei, Zustand, or external `.glb` downloads).
- Clamp WebGL `dpr` to `Math.min(window.devicePixelRatio || 1, 1.5)`, pause `requestAnimationFrame` when `#connect` is off-screen (`IntersectionObserver`) or settled idle, and dispose all geometries, materials, textures, PMREM targets, and `WebGLRenderer` on unmount.
- Respect `prefers-reduced-motion: reduce` (instant boot/state transitions, zero continuous idle float/tilt).
- Never intercept page scroll wheel (`enableZoom` absent; wheel events pass freely through canvas; `touch-action: pan-y` on canvas outside active horizontal drag).
- Support both `[data-theme='light']` and `[data-theme='dark']` cleanly with zero unexpected browser audio.
- Preserve `ConnectHint` (`area?: CollaborationArea; projectTitle?: string;`), `legacyCopy`, live screen-reader announcements (`role="status"`), and `"Discuss Build"` handoff in `App.tsx`.
- Keep tests in `tests/` outside `src/` so `tsc --noEmit` (`tsconfig.json` includes `src` only) passes cleanly while `bun test` executes TypeScript unit tests directly.

## Review Focus

- **Screen UV Y-axis orientation (`v` flipped from Three.js bottom-up to Canvas2D top-down):** Clicking the upper row (`Send Email`) on the 3D screen must hit index `0`, not row `3`. Pinned in Task 2 (`hitTestScreenUv` top-vs-bottom coordinate assertions).
- **Topic & selection wrap-around:** Cycling `activeTopic` or D-pad row selection past either end (`0` or last item) must wrap cleanly without `undefined`. Pinned in Task 2 (`cycleConnectTopic` and `moveConsoleSelection` boundary tests).
- **`"Discuss Build"` handoff with missing `area` & clearing `Re:` hint:** Passing `{ projectTitle: 'Aavarata' }` with `area: undefined` must still produce a valid draft and auto-boot Active; clearing `Re:` must remove project framing and reset topic to `'General'`. Pinned in Task 2 (`buildConnectMailDraft`) and verified in Task 4.
- **No-WebGL / context-loss fallback:** If WebGL is unsupported, disabled, or triggers `webglcontextlost`, `ConnectSection` must switch cleanly to the interactive DOM fallback card with all 4 actions and topic chips. Pinned in Task 4 (`detectWebGLSupport` unit test + `ErrorBoundary` + `onContextLost`).
- **Drag vs. click separation (`< 6px` threshold):** Dragging the 3D console to inspect side bevels must not fire buttons or links on pointer release. Pinned in Task 3 (`DRAG_THRESHOLD_PX = 6`).

---

### Task 1: Add `three` and `@types/three` dependencies

**Files:**
- Modify: [package.json](file:///d:/projects/protfolio/package.json), [bun.lock](file:///d:/projects/protfolio/bun.lock)

**Interfaces:**
- Produces: Runtime `three` module (`three`, `three/addons/geometries/RoundedBoxGeometry.js`, `three/addons/environments/RoomEnvironment.js`) and TypeScript declarations (`@types/three`).

- [ ] **Step 1: Install `three` and `@types/three` via Bun**

Run: `bun add three; bun add -d @types/three`
Expected: `package.json` includes `"three"` in `dependencies` and `"@types/three"` in `devDependencies`, with `bun.lock` updated.

- [ ] **Step 2: Verify TypeScript and Vite still build cleanly**

Run: `bun run typecheck; bun run build`
Expected: Both exit with code `0` and zero TypeScript errors.

- [ ] **Step 3: Commit dependency update**

```bash
git add package.json bun.lock
git commit -m "chore: add three and @types/three for interactive 3d connect console"
```

---

### Task 2: Pure Console State, Mailto Draft, UV Hit-Testing & OLED Canvas Renderer

**Files:**
- Create: [connectConsoleModel.ts](file:///d:/projects/protfolio/src/components/connect/connectConsoleModel.ts)
- Test: `tests/connectConsoleModel.test.ts`

**Interfaces:**
- Produces:
  - `COLLABORATION_AREAS`, `CollaborationArea`, `CONNECT_TOPICS`, `ConnectTopic`
  - `ConsolePowerState = 'standby' | 'booting' | 'active'`
  - `ConsoleActionId = 'email' | 'copy' | 'github' | 'linkedin'`
  - `CONSOLE_ACTIONS: readonly { id: ConsoleActionId; label: string; sublabel: string }[]`
  - `SCREEN_WIDTH = 1024`, `SCREEN_HEIGHT = 768`
  - `buildConnectMailDraft(email: string, topic: ConnectTopic, projectTitle?: string): { mailSubject: string; mailBody: string; mailtoHref: string }`
  - `cycleConnectTopic(current: ConnectTopic, delta: 1 | -1): ConnectTopic`
  - `moveConsoleSelection(currentIndex: number, delta: 1 | -1): number`
  - `hitTestScreenUv(u: number, v: number, hasProjectHint: boolean): { type: 'row'; actionId: ConsoleActionId; index: number } | { type: 'clear-project' } | null`
  - `renderConsoleScreen(ctx: CanvasRenderingContext2D, params: ConsoleScreenRenderParams): void`

- [ ] **Step 1: Write failing unit tests for topic cycling, selection wrap, `mailto:` drafts, and UV hit-testing**

Create `tests/connectConsoleModel.test.ts`:

```ts
import { describe, expect, it } from 'bun:test';
import {
  buildConnectMailDraft,
  cycleConnectTopic,
  hitTestScreenUv,
  moveConsoleSelection,
} from '../src/components/connect/connectConsoleModel';

describe('cycleConnectTopic', () => {
  it('wraps forward and backward cleanly across General and collaboration areas', () => {
    expect(cycleConnectTopic('General', 1)).toBe('Hackathon Teams');
    expect(cycleConnectTopic('Systems & Security', 1)).toBe('General');
    expect(cycleConnectTopic('General', -1)).toBe('Systems & Security');
  });
});

describe('moveConsoleSelection', () => {
  it('wraps selection across the 4 contact actions', () => {
    expect(moveConsoleSelection(0, -1)).toBe(3);
    expect(moveConsoleSelection(3, 1)).toBe(0);
    expect(moveConsoleSelection(1, 1)).toBe(2);
  });
});

describe('buildConnectMailDraft', () => {
  it('handles General, topic-only, project-without-area, and project+topic drafts', () => {
    const general = buildConnectMailDraft('a@b.com', 'General');
    expect(general.mailSubject).toBe('Let’s Collaborate');
    expect(general.mailtoHref).toContain('mailto:a@b.com?subject=');

    const topicOnly = buildConnectMailDraft('a@b.com', 'AI & Agentic Prototypes');
    expect(topicOnly.mailSubject).toBe('Collaborating on AI & Agentic Prototypes');
    expect(topicOnly.mailBody).toContain('AI & Agentic Prototypes');

    const projectOnly = buildConnectMailDraft('a@b.com', 'General', 'Aavarata');
    expect(projectOnly.mailSubject).toBe('Discussing Aavarata');
    expect(projectOnly.mailBody).toContain('Aavarata');

    const both = buildConnectMailDraft('a@b.com', 'Systems & Security', 'Kavacha');
    expect(both.mailSubject).toBe('Discussing Kavacha (Systems & Security)');
  });
});

describe('hitTestScreenUv', () => {
  it('maps Three.js bottom-up V coordinates to top-down canvas rows and clear badge', () => {
    // Upper rows have high Three.js V (near 1.0); lower rows have low V (near 0.0)
    const firstRow = hitTestScreenUv(0.5, 0.64, false);
    expect(firstRow).toEqual({ type: 'row', actionId: 'email', index: 0 });

    const lastRow = hitTestScreenUv(0.5, 0.16, false);
    expect(lastRow).toEqual({ type: 'row', actionId: 'linkedin', index: 3 });

    expect(hitTestScreenUv(0.86, 0.88, false)).toBeNull();
    expect(hitTestScreenUv(0.86, 0.88, true)).toEqual({ type: 'clear-project' });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun test tests/connectConsoleModel.test.ts`
Expected: FAIL because `src/components/connect/connectConsoleModel.ts` does not exist yet.

- [ ] **Step 3: Implement `connectConsoleModel.ts` with pure state helpers, shared layout constants, `hitTestScreenUv`, and `renderConsoleScreen`**

Create [connectConsoleModel.ts](file:///d:/projects/protfolio/src/components/connect/connectConsoleModel.ts):
- Define `SCREEN_WIDTH = 1024`, `SCREEN_HEIGHT = 768`, `SCREEN_ROW_RECTS` (4 horizontal interactive cards stacked cleanly in `[y: 230..692]` so Three.js `v = 0.64` hits row 0 and `v = 0.16` hits row 3), and `CLEAR_PROJECT_RECT` in the top-right header (`[x: 760..968, y: 56..118]`, matching `u=0.86, v=0.88`).
- Implement `hitTestScreenUv(u, v, hasProjectHint)` converting `x = u * SCREEN_WIDTH` and `y = (1 - v) * SCREEN_HEIGHT`.
- Implement `renderConsoleScreen(ctx, params)` rendering:
  - Subtle OLED pixel/dot grid background (`#0A0E14`).
  - **Standby:** softly pulsing center dot (`pulsePhase` `0..1`) + crisp `"POWER ON"` micro-label.
  - **Booting:** horizontal scanline progress bar (`bootProgress` `0..1`) + `"Stay tuned"` centered title + `"CONNECT OS"` eyebrow.
  - **Active:** header `"GET IN TOUCH"`, active topic pill (`General` or chosen area), optional `RE: <PROJECT> ×` clearable chip (truncated cleanly with ellipsis), and the 4 `CONSOLE_ACTIONS` rows with `▸` cursor highlight, hover glow, and `Copied!` emerald confirmation badge on the `copy` row.

- [ ] **Step 4: Run tests and typecheck to verify Task 2 passes**

Run: `bun test tests/connectConsoleModel.test.ts; bun run typecheck`
Expected: All 4 test cases PASS and `tsc --noEmit` exits `0`.

- [ ] **Step 5: Commit pure model and tests**

```bash
git add src/components/connect/connectConsoleModel.ts tests/connectConsoleModel.test.ts
git commit -m "feat(connect): add 3d console state model, uv hit testing, and oled renderer"
```

---

### Task 3: Procedural 3D Handheld Console Scene (`ConnectConsole3D.tsx`)

**Files:**
- Create: [ConnectConsole3D.tsx](file:///d:/projects/protfolio/src/components/connect/ConnectConsole3D.tsx)

**Interfaces:**
- Consumes: `connectConsoleModel.ts` (`ConsolePowerState`, `ConnectTopic`, `ConsoleActionId`, `SCREEN_WIDTH`, `SCREEN_HEIGHT`, `hitTestScreenUv`, `renderConsoleScreen`)
- Produces: Default-exported React component `ConnectConsole3D` accepting:
  ```ts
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
  ```

- [ ] **Step 1: Implement `ConnectConsole3D.tsx` procedural hardware geometry & studio lighting**

Build the procedural Three.js hardware rig inside a `useEffect` mount:
- Initialize `WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })` with `setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))`, `ACESFilmicToneMapping`, and `RoomEnvironment` via `PMREMGenerator` (disposing `RoomEnvironment` immediately and disposing `envRT` on unmount).
- Build `consoleGroup` (square-portrait ~`2.44 × 2.66 × 0.34`):
  - Main chassis using `RoundedBoxGeometry(2.44, 2.66, 0.34, 5, 0.14)` (`three/addons/geometries/RoundedBoxGeometry.js`).
  - Upper-half recessed bezel (`RoundedBoxGeometry(2.04, 1.46, 0.05, 3, 0.06)`), inner `PlaneGeometry(1.88, 1.41)` mapped to the `1024×768` `CanvasTexture` (`SRGBColorSpace`, `anisotropy: Math.min(4, maxAnisotropy)`), and protective specular `MeshPhysicalMaterial` glass layer (`clearcoat: 1`, `opacity: 0.12`, `transparent: true`).
  - Top-left vent slots (2 capsule slats above screen).
  - Lower control deck (`y < -0.18`):
    - **D-Pad (lower-left):** 4 directional meshes (`dpad-up`, `dpad-down`, `dpad-left`, `dpad-right`) + clickable center `OK` mesh (`dpad-ok`) + 4×3 perforated speaker grille dots beside/below.
    - **Power Button + LED (lower-center):** pill key (`power`) + emissive LED sphere (muted in standby, `#34D399` glow when booting/active).
    - **Face-Mounted Rotary Dial (lower-right):** knurled cylinder (`dial`) + directional notch rotating around `+Z` (`targetDialAngle`).
  - Bottom-center USB-C collar + 3D `TubeGeometry` cable extending to bottom edge (`y = -2.25`).
- Register interactive meshes in an explicit `interactiveMeshes` map so Three.js `Raycaster` only tests hit targets + the screen plane.

- [ ] **Step 2: Add pointer drag physics, raycast actions, theme reactivity, visibility gating, and full disposal**

- **Drag vs. Click (`DRAG_THRESHOLD_PX = 6`):** Pointer drag rotates `consoleGroup` (`yaw` clamped `[-0.73, 0.73]` rad / `±42°`, `pitch` clamped `[-0.45, 0.45]` rad / `±26°`); release springs smoothly back to resting pose (tilted `yaw: -0.16, roll: 0.08` in Standby; upright `0, 0` when Booting/Active). Desktop hover adds subtle `±6°` parallax when not dragging.
- **Mesh & Screen Actions:** Clicking `< 6px` depresses the targeted physical mesh (`-Z` offset spring) and triggers `onTogglePower`, `onMoveSelection`, `onCycleTopic`, `onTriggerAction`, or `hitTestScreenUv` (hovering screen rows also sets `cursor: pointer` and redraws the hovered row highlight). Clicking outside specific hardware controls while in `standby` also boots the console (`onTogglePower`).
- **Live Theme Sync:** Separate `useEffect` updates chassis/bezel/button/dial/cable materials cleanly for `'light'` (warm anodized ceramic `#ECEEF2` + slate `#1E2430`) vs `'dark'` (matte obsidian `#1A1C23` + deep `#0D0F14`) and forces an OLED redraw.
- **Lifecycle Hygiene:** Listen to `IntersectionObserver` (`rootMargin: '80px'`) and `webglcontextlost` (preventDefault + `onContextLost()`), pause `requestAnimationFrame` when off-screen or settled idle (throttled `~24fps` only while pulsing standby dot or booting), and dispose every geometry, material, texture, and renderer on unmount.

- [ ] **Step 3: Typecheck and build to confirm Vite code-splits `three` into a lazy chunk**

Run: `bun run typecheck; bun run build`
Expected: `tsc --noEmit` passes with `0` errors; `vite build` outputs a separate `ConnectConsole3D-*.js` chunk without bundling Three.js into the main `index-*.js` entry.

- [ ] **Step 4: Commit 3D console component**

```bash
git add src/components/connect/ConnectConsole3D.tsx
git commit -m "feat(connect): implement procedural three.js 3d handheld console"
```

---

### Task 4: Section Integration, Cable Pill, Keyboard & No-WebGL Fallbacks, and Styling

**Files:**
- Modify: [ConnectSection.tsx](file:///d:/projects/protfolio/src/components/sections/ConnectSection.tsx)
- Modify: [App.tsx](file:///d:/projects/protfolio/src/App.tsx)
- Modify: [global.css](file:///d:/projects/protfolio/src/styles/global.css)
- Test: `tests/connectSectionFallback.test.ts`

**Interfaces:**
- Consumes: `connectConsoleModel.ts`, `ConnectConsole3D.tsx` (lazy), `PERSONAL_INFO` (`src/config/portfolioData.ts`)
- Produces: Updated `ConnectSection` exporting `CollaborationArea`, `ConnectHint`, and `ConnectSection` (accepting optional `theme?: 'light' | 'dark'`).

- [ ] **Step 1: Add pure WebGL detection & hint-reset tests in `tests/connectSectionFallback.test.ts`**

Create `tests/connectSectionFallback.test.ts` testing `detectWebGLSupport`, `resolveTopicOnHintChange`, and `resolveClearHintState`:

```ts
import { describe, expect, it } from 'bun:test';
import {
  detectWebGLSupport,
  resolveClearHintState,
  resolveTopicOnHintChange,
} from '../src/components/connect/connectConsoleModel';

describe('Connect hint & WebGL detection helpers', () => {
  it('auto-boots with project area (or General when omitted) when projectTitle is present', () => {
    expect(resolveTopicOnHintChange({ projectTitle: 'Aavarata' })).toEqual({
      shouldAutoBoot: true,
      topic: 'General',
    });
    expect(
      resolveTopicOnHintChange({ projectTitle: 'Kavacha', area: 'Systems & Security' })
    ).toEqual({
      shouldAutoBoot: true,
      topic: 'Systems & Security',
    });
  });

  it('resets topic to General when project hint is cleared', () => {
    expect(resolveClearHintState()).toBe('General');
  });

  it('detects WebGL availability safely from a canvas probe', () => {
    expect(detectWebGLSupport(() => ({ getContext: () => null }))).toBe(false);
    expect(detectWebGLSupport(() => ({ getContext: () => ({}) }))).toBe(true);
    expect(
      detectWebGLSupport(() => {
        throw new Error('Blocked');
      })
    ).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails, then add `detectWebGLSupport`, `resolveTopicOnHintChange`, and `resolveClearHintState` to `connectConsoleModel.ts`**

Run: `bun test tests/connectSectionFallback.test.ts` → FAIL → implement the three helpers in [connectConsoleModel.ts](file:///d:/projects/protfolio/src/components/connect/connectConsoleModel.ts) → re-run `bun test` → PASS.

- [ ] **Step 3: Refactor `ConnectSection.tsx` around the 3D stage, ErrorBoundary, cable pill, and accessible DOM controls**

Update [ConnectSection.tsx](file:///d:/projects/protfolio/src/components/sections/ConnectSection.tsx):
- Preserve `CollaborationArea`, `ConnectHint`, `legacyCopy`, `liveAnnouncement` (`role="status"`), and `PERSONAL_INFO.contact` integration.
- Track `powerState` (`'standby' | 'booting' | 'active'`), `bootProgress`, `activeTopic`, `selectedIndex`, `copyStatus`, `webglAvailable` (`false` if `WebGLRenderingContext` unavailable or `onContextLost` fired), `reducedMotion`, and observed `resolvedTheme` (`theme` prop or `MutationObserver` on `document.documentElement[data-theme]`).
- On `connectHint?.projectTitle` change: auto-boot immediately (`'active'`, `bootProgress = 1`) and set `activeTopic = connectHint.area ?? 'General'`.
- Boot timer: `650ms` `requestAnimationFrame` tween from `standby` → `booting` → `active` (instant `'active'` when `reducedMotion` is true), cleaned up on unmount/re-toggle.
- Render:
  - Header kicker (`04 / Let's Connect`, `Available for builds` pulse badge), `"Get in touch"` heading, and state cue line.
  - `.connect-console-stage`: `<ConsoleErrorBoundary>` + `<Suspense>` wrapping lazy `<ConnectConsole3D />` (showing the synced static fallback card during load or whenever `!webglAvailable` / boundary caught an error).
  - Bottom cable-end pill button (`Hyderabad, India · Power On` / `Put to Sleep`) aligned right beneath the 3D cable exit.
  - Compact accessible DOM strip below: optional `Re: <ProjectTitle> ×` pill, topic chips (`General` + 4 areas), and action pills (`Send Email`, `Copy Email`, `GitHub`, `LinkedIn`).

- [ ] **Step 4: Pass `theme={theme}` in `App.tsx` and style `.connect-console-stage`, cable pill, fallback card, and mobile layout in `global.css`**

- Update [App.tsx](file:///d:/projects/protfolio/src/App.tsx#L201-L204) to pass `theme={theme}` to `<ConnectSection />`.
- Update [global.css](file:///d:/projects/protfolio/src/styles/global.css#L2009-L2287) (keeping responsive breakpoints, light/dark token contrast, accessible `:focus-visible` rings, `touch-action: pan-y` on `.connect-console-canvas`, centered cable stem + `.connect-cable-pill` seam alignment, and compact mobile sizing below `520px`).

- [ ] **Step 5: Run full verification (tests, typecheck, build) and browser visual check**

Run: `bun test; bun run typecheck; bun run build`
Expected: All unit tests pass, `tsc --noEmit` passes, and `vite build` succeeds cleanly.
Then start local dev server (`bun run dev`) and inspect `#connect` via the `browser` subagent across:
- Desktop dark theme & light theme (Standby tilted view → click 3D console to boot `"Stay tuned"` → Active `"Get in touch"` menu, drag 3D rotation, dial topic cycling, `Copy Email` confirmation)
- `"Discuss Build"` auto-boot from a project dialog
- Mobile viewport (`375×812`) ensuring zero horizontal overflow and clean scrolling past the 3D canvas.

- [ ] **Step 6: Commit completed Connect 3D Console feature**

```bash
git add src/components/connect/connectConsoleModel.ts src/components/sections/ConnectSection.tsx src/App.tsx src/styles/global.css tests/connectSectionFallback.test.ts
git commit -m "feat(connect): replace connect section with interactive 3d handheld console"
```

---

## Self-Review Notes

- **Spec coverage:** Covers every section of `2026-12-10-connect-3d-console-design.md` (Three.js only, square-portrait procedural mesh, 3-state boot flow, UV + hardware controls, drag spring-return, scroll safety, light/dark sync, `"Discuss Build"` handoff, ErrorBoundary/Suspense/no-WebGL fallback, and disposal).
- **Placeholder check:** Zero `TBD`s; every file path, exported symbol, test command, and edge case maps directly to `tests/` and `src/`.
- **Type consistency:** `ConnectTopic`, `ConsolePowerState`, `ConsoleActionId`, `buildConnectMailDraft`, `hitTestScreenUv`, `resolveTopicOnHintChange`, and `resolveClearHintState` match identically across Tasks 2, 3, and 4.
