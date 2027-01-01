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
- `src/styles/hero-editions.css` — Polarity-adaptive header, native mobile drawer, and cross-device site polish.
- `src/styles/swiss-hero.css` — 4-chapter Asymmetric Swiss Poster 3D Depth-Assemble hero styles (alternating white and vivid orange).
- `src/styles/about-pinboard.css` — About gallery section styles and clean white layout rules.
- `src/styles/hanging-id-card.css` — Frameless top-hung woven lanyard, hole-locked clasp, and Swiss Museum Pass ID card styles.

### Components (`src/components/`)

- **Common (`src/components/common/`)**
  - `KSLogo.tsx` — Brand logo component.
- **Navigation (`src/components/navigation/`)**
  - `GlobalHeader.tsx` — Top-level site navigation header with adaptive polarity, tactile sound toggle, and mobile drawer.
- **Hero Editions (`src/components/hero/`)**
  - `heroEditionsModel.ts` — Shared polarity types and legacy 4-edition model helpers.
  - `swissHeroModel.ts` — Pure 3D Depth-Assemble scatter vectors, scroll-to-chapter plateau mapping, and staggered kinetic character transforms.
- **About Pinboard (`src/components/about/`)**
  - `aboutPinboardModel.ts` — Pure pinboard layout presets, drag bounds clamping, build-loop steps, and studio pass data.
  - `hangingIdCardModel.ts` — Pure spring-pendulum lanyard physics, elastic drag bounds, curved ribbon geometry, and deterministic QR matrix generator.
  - `HangingIdCard.tsx` — Interactive top-hung lanyard ID card with spring swing, pull-to-reveal woven strap name (`SIDDARTHA` → `SIDDARTHA KAILASA`), hole-locked metal clasp, 3D hover tilt, and Swiss Museum Pass barcode back.
- **Education (`src/components/education/`)**
  - `EducationPlaceSketch.tsx` — Architectural pen-and-ink SVG elevation sketches for Geetha High School, Vertex Junior College, and the 2026–29 Systems Lab.
  - `MobileWireOBinding.tsx` — Photorealistic unified-SVG Wire-O steel spiral binding (`xMidYMid slice` responsive twin-wire pairs), die-cut punched holes, micro-perforation, and curved 3D SVG page-curl corner for mobile.
- **Sections (`src/components/sections/`)**
  - `HeroSection.tsx` — 4-chapter reversible scroll-driven Asymmetric Swiss Poster 3D Depth-Assemble hero (`SIDDARTHA KAILASA → PORTFOLIO → DEVELOPER → CREATOR`).
  - `AboutSection.tsx` — Clean 3-column Gallery Centerpiece About section with first-person engineering bio, top-hung lanyard ID card, and expandable 0→1 Build Loop accordion.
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
- `tests/swissHeroModel.test.ts` — Unit tests for 3D Depth-Assemble scatter symmetry, chapter polarity, and scroll-to-chapter mapping.
- `tests/aboutPinboard.test.ts` — Unit tests for studio pinboard bounds clamping and responsive layout presets.
- `tests/hangingIdCard.test.ts` — Unit tests for lanyard spring physics, elastic bounds, curved SVG path geometry, and QR matrix generation.
- `tests/tactileSound.test.ts` — Unit tests for opt-in tactile sound state, subscriber updates, and SSR-safe playback.

## Documentation (`docs/`)

- `docs/REPO_MAP.md` — This repository map.
- `docs/ideation/` — Ideation notes and HTML prototypes.
- `docs/plans/` — Feature implementation plans.
- `docs/superpowers/` — Superpowers specs and plans.
