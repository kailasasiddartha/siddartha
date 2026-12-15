# Connect Section — Interactive 3D Handheld Console Design

**Date:** 2026-12-10  
**Status:** Draft (Pending Builder Check & User Approval)  
**Target Files:** `src/components/sections/ConnectSection.tsx`, `src/components/connect/ConnectConsole3D.tsx`, `src/styles/global.css`, `src/App.tsx`, `package.json`

---

## 1. Intent & Why

Visitors scrolling to the bottom of the portfolio (`#connect`) currently see a static centered headline, an email pill, and three utility pills. While functional, it misses an opportunity to end the portfolio with a memorable, tactile signature piece.

Inspired by the reference video's interactive Playdate-style handheld gadget, `#connect` will center on a **real interactive 3D handheld console rendered in WebGL** that visitors can tilt, inspect in 3D space, power on through a short boot sequence, and use directly to choose a collaboration topic and initiate contact—styled to match the portfolio's existing light/dark themes and emerald/blue accents rather than an isolated bright orange backdrop.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **True 3D Interactive Hardware:** Render an actual 3D handheld console mesh (chassis, recessed screen bezel, glass cover, speaker vents/grille, 3D D-pad, 3D rotary dial, 3D power button + LED, and bottom-mounted 3D USB-C plug + curved cable leading to an interactive status pill) that tilts/rotates smoothly on pointer drag and subtle hover parallax.
- **Faithful Video Boot & Menu Flow:**
  1. **Standby (default):** Console rests slightly tilted in 3D space (`~-10°` yaw / `~6°` roll) with a dark OLED screen showing a softly pulsing center standby dot and a clear `"Click console to power on"` prompt.
  2. **Booting (~650ms):** Clicking the console or 3D power button depresses the button in 3D, smoothly rotates the console upright to face the viewer, lights the emerald power LED, and shows `"Stay tuned"` on screen before opening the contact OS.
  3. **Active (`"Get in touch"` OS):** Displays `"Get in touch"`, the active collaboration intent (`General`, `Hackathon Teams`, `AI & Agentic Prototypes`, `Full-Stack Web Apps`, `Systems & Security`), any active `Re: <ProjectTitle>` tag, and 4 interactive actions (`Send Email`, `Copy Email`, `GitHub`, `LinkedIn`).
- **Two Ways to Operate:** Visitors can click/tap rows directly on the 3D OLED screen (via Three.js UV raycasting) **or** operate the physical 3D controls: the **3D rotary dial** (and D-pad Left/Right) cycles collaboration topics, **D-pad Up/Down** moves the active cursor, **D-pad Center (`OK` button)** activates the highlighted row, and the **3D power button** toggles Standby/Active.
- **Seamless `"Discuss Build"` Handoff:** Preserve `connectHint` from `ProjectDetailDialog` (`src/App.tsx`). When `connectHint?.projectTitle` is set, the console automatically boots straight into **Active** mode with the matching collaboration area pre-selected and `Re: <ProjectTitle>` shown on screen (with an option to clear the project hint).
- **Light & Dark Theme Cohesion:** Sync live with `data-theme` (`light` / `dark`) in `src/styles/variables.css`, matching the dark OLED screen + green/blue aesthetic of the project preview stages.
- **Fast Page Load & Clean Fallbacks:** Lazy-load Three.js in a separate async chunk so initial hero load is unaffected. Provide a crisp static fallback card (with all contact actions) if WebGL is unavailable, initializing, or fails, plus a compact accessible DOM action bar / screen-reader layer so keyboard-only and assistive-tech users never rely exclusively on WebGL.

### Non-Goals
- No multi-field contact forms, message textareas, or backend email submission endpoints (`mailto:` + clipboard copy remain the zero-friction contact flow).
- No full-bleed bright red-orange background or external audio/music player (purely visual tactile feedback—no unexpected browser audio).
- No changes to Hero, About, Education, Experience, or Projects pages.

### Anti-Goals
- **Not a 2D image or flat CSS card:** The handheld must have real 3D geometry, depth, side bevels, specular shading, and pointer-driven 3D rotation.
- **No scroll hijacking:** Dragging the 3D console orbits/tilts it locally without disabling mouse-wheel page scrolling (`enableZoom` disabled / wheel events passed through to the page).
- **No unclickable contact info:** Even if WebGL fails or a user prefers keyboard Tab navigation, `Send Email`, `Copy Email`, `GitHub`, and `LinkedIn` must remain immediately reachable.

---

## 3. Constraints

- **Framework & Toolchain:** React `18.3.1`, TypeScript `5.4.5`, Vite `5.3.4`, `lucide-react` (`package.json`).
- **3D Dependency Budget:** Keep dependencies minimal—add only `three` and `@types/three` (vanilla Three.js inside a lazy-loaded React component rather than adding React Three Fiber + drei + Zustand, avoiding React 18/19 peer-dependency churn and keeping bundle size smaller).
- **Performance & Lifecycle (`3d-web-experience` rules):**
  - Clamp canvas `dpr` to `Math.min(window.devicePixelRatio, 1.5)` (or `1`–`1.5` mobile-safe) and suspend `requestAnimationFrame` when `#connect` is off-screen (`IntersectionObserver`) and idle (no active spring settle, pointer hover, or pulsing dot redraw needed beyond throttled standby pulse).
  - Properly dispose all geometries, materials, textures, and `WebGLRenderer` on unmount.
  - Wrap the lazy 3D scene in a React ErrorBoundary + `Suspense` fallback.
- **Motion & Accessibility:**
  - Respect `prefers-reduced-motion: reduce` (skip boot delay/float/tilt animations and show instant state transitions).
  - Preserve live screen-reader announcements (`role="status"` copy confirmation) and `legacyCopy` clipboard fallback from `ConnectSection.tsx`.

---

## 4. Approaches Considered

| Approach | Visuals & Interactivity | Bundle & Code Fit | Outcome |
| --- | --- | --- | --- |
| **A. Vanilla Three.js (`three`) + High-DPI `CanvasTexture` + DOM Fallback Bar** | Real 3D beveled hardware, true lighting/glass reflection, raycasted 3D buttons/dial/screen, smooth spring tilt & drag-to-inspect | Adds only `three` + `@types/three` in a lazy chunk; zero React 18 peer conflicts; deterministic frame loop & clean disposal | **Selected** |
| **B. React Three Fiber v8 + `@react-three/drei` + `<Html>`** | Real 3D hardware with declarative JSX and DOM inside `<Html>` | Pulls ~8 packages pinned to R3F v8 for React 18; `<Html transform>` often suffers Safari/subpixel jitter during 3D rotation | Rejected |
| **C. CSS 3D Transforms + Inline SVG** | Zero extra packages, crisp vector text | Fake 2.5D card depth—lacks true 3D side extrusion, lighting, and rotatable hardware body requested by user | Rejected |

**Decision & Why:** **Approach A (Vanilla Three.js lazy chunk + high-DPI `CanvasTexture` screen + accessible DOM control fallback)** delivers genuine, crisp, draggable 3D hardware matching the video without `<Html>` transform jitter or heavy R3F dependency trees.

---

## 5. Architecture & Detailed Design

### 5.1 Section Layout & State Ownership (`ConnectSection.tsx`)
- Keeps the `#connect` section anchor, `section-atmo-blue` atmosphere, and top kicker row:
  - `04 / Let's Connect` pill (`--color-blue` dot)
  - `Available for builds` pulse badge (`--color-green` pulse dot)
- Title & Cue:
  - Heading: `Get in touch` (clean expressive display styling matching portfolio typography, with subtle accent color).
  - Compact cue line below heading: dynamically reflects console state (`"Click or drag the 3D console · Press power to boot"` in Standby; `"Booting Connect OS..."` during boot; active project/topic hint when awake).
- **Lifted Intent & `mailto:` State (Design Call):**
  - `ConnectSection` owns `activeTopic: 'General' | CollaborationArea` (extending local union without breaking `ConnectHint` or `App.tsx`).
  - Whenever `activeTopic !== 'General'` or `connectHint?.projectTitle` is present, `mailSubject` and `mailBody` dynamically reflect both (e.g., `Discussing <Project> (<Topic>)` when a project is attached, or `Collaborating on <Topic>` when only a topic is selected).
  - **Project Hint Sync & Clear Rules:** When `connectHint?.projectTitle` arrives from `"Discuss Build"`, the console auto-boots to Active with `activeTopic` pre-set to `connectHint.area ?? 'General'` and shows `Re: <ProjectTitle>`. Cycling the dial/D-pad updates `activeTopic` while **keeping** `Re: <ProjectTitle>` attached until the user clears it (via either the DOM clear button or the raycasted `×` hitbox on the 3D screen badge). Clearing `Re: <ProjectTitle>` calls `onClearConnectHint()` and resets `activeTopic` back to `'General'`.
- Centerpiece Stage (`ConnectConsoleStage`):
  - Fixed responsive viewport container (`clamp(360px, 58vh, 500px)` height) holding the `<ConnectConsole3D />` WebGL canvas, anchored at bottom center by a visual **cable-end DOM status pill** (`Hyderabad, India · Power On` in Standby / `Hyderabad, India · Put to Sleep` when Active) visually aligned where the 3D bottom cable exits the canvas frame. Clicking the cable-end pill toggles Standby/Active power cleanly.
- Accessible Action & Topic Strip (Design Call):
  - Compact, keyboard-accessible pill strip directly below the cable pill providing full parity with the 3D console: topic switcher chips (`General` + 4 `COLLABORATION_AREAS`), `Re: <Project>` clearable badge, and action pills (`Send Email`, `Copy Email`, `GitHub`, `LinkedIn`). The static non-WebGL fallback card renders these same synced controls.

### 5.2 3D Hardware Console Model (`ConnectConsole3D.tsx`)
Constructed procedurally in Three.js with clean rounded extrusions and physically based materials (`MeshStandardMaterial` / `MeshPhysicalMaterial`) matching the **compact square-portrait Playdate-style silhouette** from the reference video:
1. **Square-Portrait Chassis (`ExtrudeGeometry` with beveled rounded rectangle, ~`1 : 1.08` aspect):**
   - Light theme: matte warm anodized ceramic (`#EAECEF`, roughness `0.45`, subtle clearcoat) with dark slate bezel (`#111827`).
   - Dark theme: matte obsidian/graphite (`#1A1B21`, roughness `0.42`) with deep charcoal bezel (`#090B10`).
   - **Upper half** of the front face holds the wide `4:3` recessed OLED screen (`1024×768` texture) and top-left horizontal speaker/vent slots.
   - **Lower half** (below the screen) houses the tactile control deck so zero controls overlap the screen.
2. **Recessed OLED Display + Protective Glass:**
   - Inner `4:3` plane mapped to a `1024×768` `CanvasTexture` (`anisotropy` capped at 4, crisp DPR scaling) rendering Standby / `"Stay tuned"` / `"Get in touch"` UI.
   - Thin recessed frame border + low-opacity `MeshPhysicalMaterial` specular glass pane above the screen for authentic depth reflections as the user tilts the device.
3. **Physical Interactive Controls on Lower Control Deck (raycasted meshes with hover cursor & `-Z` press animation):**
   - **D-Pad (lower-left):** 4-way rounded cross (`up`, `down`, `left`, `right` hitboxes) plus an explicit **clickable Center `OK` button mesh** (`-Z` depression on click). `Up`/`Down` moves row focus, `Left`/`Right` cycles `activeTopic`, and `Center OK` triggers the highlighted action (`mailto:`, `Copy Email`, `GitHub`, `LinkedIn`).
   - **Face-Mounted Rotary Dial (lower-right, `+Z` face axis — Design Call):** Knurled circular cylinder + recessed directional notch mounted directly on the front lower-right face (matching the video's front-face circular knob rather than a side foldout crank). Clicking rotates it smoothly around the `Z` axis by `+45°` (`Math.PI / 4`) per click to cycle `activeTopic` (`General` → `Hackathon Teams` → `AI & Agentic Prototypes` → `Full-Stack Web Apps` → `Systems & Security`).
   - **Power Button + Status LED (lower-center/right edge):** Tactile pill key that depresses on `-Z` when clicked to toggle Standby/Active; companion LED glows muted off/amber in Standby and bright emerald (`#34D399`) when Active.
4. **Hardware Details (non-interactive silhouette fidelity):**
   - Top-left horizontal speaker/vent slots above the screen bezel.
   - Bottom-left 4×3 perforated speaker grille dot array beside/under the D-pad.
   - Bottom-center USB-C/AUX collar + curved 3D `TubeGeometry` cable extending smoothly down to the bottom edge of the canvas to meet the cable-end DOM status pill.

### 5.3 Interactive Screen UI (`CanvasTexture` + UV Raycasting)
- The `1024×768` offscreen 2D canvas redraws cleanly whenever state changes (`powerState`, `selectedIndex`, `hoveredRow`, `activeTopic`, `projectTitle`, `copyStatus`, `theme`, `bootProgress`):
  - **Standby:** Pure dark `#0A0E14` screen with subtle dot-matrix grid and a softly pulsing emerald/blue center dot + `POWER` prompt.
  - **Booting:** Animated horizontal scanline / progress bar + centered `"Stay tuned"` typography (`~650ms`).
  - **Active (`"Get in touch"`):**
    - Top bar: `"GET IN TOUCH"` + active topic chip (e.g., `AI & Agentic Prototypes`) + optional `RE: <PROJECT>` pill.
    - 4 interactive rows with hover & D-pad selection highlight (`▸`):
      1. `Send Email` — sublabel: `kailasasiddartha@gmail.com` (triggers `mailto:` with prefilled subject/body)
      2. `Copy Email` — sublabel: `Copied to clipboard!` or `Tap to copy address`
      3. `GitHub` — sublabel: `@kailasasiddartha` (opens in new tab)
      4. `LinkedIn` — sublabel: `/in/siddarthakailasa` (opens in new tab)
    - Raycasting pointer position onto the screen mesh maps `(uv.x, uv.y)` directly to the 4 row bounding rects and the `RE: <PROJECT> ×` pill hitbox (when present), allowing direct click/hover on the 3D screen itself!

### 5.4 Pointer Physics & Camera Rules
- **Drag to Rotate/Inspect (Spring-Return — Design Call):** Pointer drag on the canvas smoothly rotates the console group (`yaw` clamped around `±42°`, `pitch` clamped around `±26°`) and **automatically springs back** toward the resting orientation on pointer release (upright `0°` facing the viewer when Active; gentle tilted pose when in Standby). Automatic spring-return ensures the screen never gets left backward and allows the render loop to suspend cleanly once settled.
- **Hover Parallax:** Subtle cursor parallax (`±6°`) on desktop mouse hover when not dragging.
- **Click vs. Drag Threshold:** Pointer travel `< 6px` counts as a click/tap on the targeted 3D control or screen row; `>= 6px` orbits the 3D console without accidentally firing buttons or links.
- **Scroll Safety:** Wheel events are never intercepted (`touch-action: pan-y` on canvas outside active drag or horizontal-friendly touch handling) so scrolling past `#connect` remains smooth on desktop and mobile.

---

## 6. What's Left to the Builder

- Exact procedural geometry dimensions, bevel radius, lighting rig intensities (key + cool rim + subtle ambient), and spring stiffness/damping constants for smooth 60fps feel.
- Exact `CanvasTexture` typography scale, padding, and row hit-rect coordinates matching the screen aspect ratio.
- Writing unit/type verification (`npm run typecheck`, `npm run build`) and visual browser verification across light theme, dark theme, mobile viewport (`375px`), `"Discuss Build"` prefill flow, and `prefers-reduced-motion`.
