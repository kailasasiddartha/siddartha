# Repository Map — `siddartha-kailasa-portfolio`

React 18 + TypeScript + Vite + Three.js portfolio application.

## Root Files

- `package.json` — Scripts (`dev`, `build`, `preview`, `typecheck`) and dependencies (`react`, `react-dom`, `three`, `lucide-react`, `vite`, `typescript`).
- `index.html` — HTML entry point.
- `tsconfig.json` — TypeScript configuration.
- `vite.config.ts` — Vite bundler configuration.

## Source (`src/`)

- `src/main.tsx` — React DOM root mount.
- `src/App.tsx` — Top-level application shell, routing, and layout.
- `src/types/index.ts` — Shared TypeScript interfaces and types.
- `src/config/portfolioData.ts` — Portfolio content (projects, experience, education, certificates, connect links).
- `src/routes/usePortfolioNavigation.ts` — Client-side navigation hook.
- `src/hooks/useInteractiveChrome.ts` — Interactive chrome / UI state hook.
- `src/utils/tactileSound.ts` — Zero-asset Web Audio API tactile micro-sound synthesizer (opt-in, muted by default).
- `src/styles/variables.css` — CSS custom properties and theme tokens.
- `src/styles/global.css` — Global styles and layout rules.
- `src/styles/hero-editions.css` — Unified 4-Edition choreographed hero styles, polarity-adaptive header, native mobile drawer, and cross-device site polish.
- `src/styles/about-pinboard.css` — Interactive Studio Pinboard About section styles matching Warm Cotton Cream, Vivid Orange, and Sunlit Peach.

### Components (`src/components/`)

- **Common (`src/components/common/`)**
  - `KSLogo.tsx` — Brand logo component.
- **Navigation (`src/components/navigation/`)**
  - `GlobalHeader.tsx` — Top-level site navigation header with adaptive polarity, tactile sound toggle, and mobile drawer.
- **Hero Editions (`src/components/hero/`)**
  - `heroEditionsModel.ts` — Pure data & cycling helpers for the 4 interactive hero editions (Ink & Plate, Origami Fold, 35mm Shutter, Gravity Typeset).
  - `HeroCenterEmblem.tsx` — Handcrafted interactive SVG centerpieces (KS print-stamp, Origami prism, 6-blade Leica iris, KS compass).
- **About Pinboard (`src/components/about/`)**
  - `aboutPinboardModel.ts` — Pure pinboard layout presets, drag bounds clamping, build-loop steps, and studio pass data.
- **Education (`src/components/education/`)**
  - `EducationPlaceSketch.tsx` — Architectural pen-and-ink SVG elevation sketches for Geetha High School, Vertex Junior College, and the 2026–29 Systems Lab.
- **Sections (`src/components/sections/`)**
  - `HeroSection.tsx` — 4-page scroll-driven tactile hero banner.
  - `AboutSection.tsx` — Interactive Studio Pinboard with draggable manifesto, 0→1 build loop, archival punch-card, and stampable studio pass.
  - `ProjectsShelfSection.tsx` — Interactive spine-to-cover Projects shelf below About.
  - `ExperienceSection.tsx` — Work experience timeline/cards.
  - `EducationSection.tsx` — Education section.
  - `CertificatesSection.tsx` — Stacked file-folder Certifications cabinet & modal viewer.
  - `CertificatesPage.tsx` — Filterable Certificates archive view.
  - `ConnectSection.tsx` — Contact / Connect section.
- **Projects (`src/components/projects/`)**
  - `ProjectsPage.tsx` — Projects exhibition/listing page.
  - `ProjectBookDialog.tsx` — Interactive 3D page-turning project book reader modal.
  - `ProjectDetailDialog.tsx` — Project detail modal/dialog.
  - `ProjectPreviewStage.tsx` — Interactive project preview stage.
  - `SwarmRebuildOverlay.tsx` — Swarm rebuild overlay effect.
- **3D Connect Console (`src/components/connect/`)**
  - `ConnectConsole3D.tsx` — Three.js 3D console React wrapper.
  - `connectArcadeGames.ts` — Pure, zero-DOM engines for the 4 built-in handheld mini-games (`KS-SNAKE`, `PONG DUEL`, `BRICK BREAK`, `ORBIT HOP`).
  - `connectConsoleController.ts` — Console interaction & animation controller.
  - `connectConsoleHardware.ts` — 3D hardware mesh builders.
  - `connectConsoleModel.ts` — Console state/model logic.
  - `connectConsoleRig.ts` — Camera/lighting/scene rig setup.

## Tests (`tests/`)

- `tests/connectConsoleModel.test.ts` — Unit tests for `connectConsoleModel.ts`.
- `tests/connectArcadeGames.test.ts` — Unit tests for the 4 built-in retro arcade mini-games.
- `tests/connectConsoleRig.test.ts` — Unit tests for `connectConsoleRig.ts`.
- `tests/connectSectionFallback.test.ts` — Unit tests for WebGL detection and project-hint state helpers.
- `tests/heroEditions.test.ts` — Unit tests for the 4-Edition hero model, polarity alternation, and project references.
- `tests/aboutPinboard.test.ts` — Unit tests for studio pinboard bounds clamping and responsive layout presets.
- `tests/tactileSound.test.ts` — Unit tests for opt-in tactile sound state, subscriber updates, and SSR-safe playback.

## Documentation (`docs/`)

- `docs/REPO_MAP.md` — This repository map.
- `docs/ideation/` — Ideation notes and HTML prototypes.
- `docs/plans/` — Feature implementation plans.
- `docs/superpowers/` — Superpowers specs and plans.
