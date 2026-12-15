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
- `src/styles/variables.css` — CSS custom properties and theme tokens.
- `src/styles/global.css` — Global styles and layout rules.

### Components (`src/components/`)

- **Common (`src/components/common/`)**
  - `KSLogo.tsx` — Brand logo component.
- **Navigation (`src/components/navigation/`)**
  - `GlobalHeader.tsx` — Top-level site navigation header.
- **Sections (`src/components/sections/`)**
  - `HeroSection.tsx` — Landing hero section.
  - `AboutSection.tsx` — About section.
  - `BraunFocusDeck.tsx` — 3D Braun-style interactive cassette/cartridge focus deck in About.
  - `AboutFocusExplorer.tsx` — Interactive focus explorer within About.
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
  - `connectConsoleController.ts` — Console interaction & animation controller.
  - `connectConsoleHardware.ts` — 3D hardware mesh builders.
  - `connectConsoleModel.ts` — Console state/model logic.
  - `connectConsoleRig.ts` — Camera/lighting/scene rig setup.

## Tests (`tests/`)

- `tests/connectConsoleModel.test.ts` — Unit tests for `connectConsoleModel.ts`.
- `tests/connectConsoleRig.test.ts` — Unit tests for `connectConsoleRig.ts`.
- `tests/connectSectionFallback.test.ts` — Unit tests for WebGL detection and project-hint state helpers.

## Documentation (`docs/`)

- `docs/REPO_MAP.md` — This repository map.
- `docs/ideation/` — Ideation notes and HTML prototypes.
- `docs/plans/` — Feature implementation plans.
- `docs/superpowers/` — Superpowers specs and plans.
