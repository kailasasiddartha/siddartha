---
title: Exhibition Casebacks on Projects Page - Plan
type: feat
date: 2026-12-09
topic: exhibition-casebacks
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Exhibition Casebacks on Projects Page - Plan

## Goal Capsule

**Objective:** Visitors landing on the `/projects` showcase can inspect and interact with live domain simulations directly on every project card face without opening a modal first, while preserving card layout stability and Case Study depth.

**Means:** Hoist compact interactive micro-views of all six existing `ProjectPreviewStage` widgets onto `/projects` cards behind a fixed-height preview slot and a single-active animation arbiter.

**Product authority:** Owned by the user (`siddartha` portfolio). Surrounding non-Home section upgrades from [the ideation report](docs/ideation/2026-12-09-non-home-interactivity-ideation.html) (`#education` Runway, `#experience` Chronology/Drawers, `#about` Signal Lens, `#connect` Switchboard, Specular Borders) are out of scope for this plan.

---

## Product Contract

### Summary

Every project card in the `/projects` showcase displays a compact, fixed-height Exhibition Caseback window with domain-specific interactive controls (AAVARTA coastal drift view canvas, Earth Lens detection targets, HealthGrid privacy cohort toggle, Ghost Queue turn steppers, FinTeens compounding sliders, and Kavacha kernel enforcement switch). At most one card runs live animation frames at a time (`LIVE` vs `STANDBY`), keeping Swarm Rebuild geometry stable and preserving full project highlights and six-view deep dives inside Case Study.

### Problem Frame

All six interactive widgets already built in [ProjectPreviewStage.tsx](src/components/projects/ProjectPreviewStage.tsx) currently mount exclusively inside [ProjectDetailDialog.tsx](src/components/projects/ProjectDetailDialog.tsx) after clicking **"Case Study"**. As a result, the `/projects` card grid displays six uniform text-heavy cards after Swarm Rebuild completes, causing visitors who scan without clicking modals to miss the portfolio's interactive engineering demos entirely.

### Requirements

**Card-Surface Preview Slots**

- R1. Each project card on `/projects` shall render a compact interactive preview container directly above its tag pills with a reserved minimum height so all row siblings align cleanly.
- R2. Each card shall expose focused controls tailored to its project domain: AAVARTA shows a coastal drift canvas and top three analysis views; Earth Lens switches civic detection targets; HealthGrid toggles isolated source boundary vs synthetic clinical cohort output; Ghost Queue increments and serves virtual turn numbers; FinTeens adjusts monthly contribution and year horizon sliders; and Kavacha toggles operator approval before simulated kernel enforcement.
- R3. Clicking "Case Study" shall continue opening the full dialog with complete project highlights, full description, and the wide dialog preview variant (including all six AAVARTA views).

**Single-Active Coordinator & Performance**

- R4. Strictly one `/projects` card preview shall execute continuous `requestAnimationFrame` work at any moment; sibling cards shall remain rendered in a steady `STANDBY` state on a clean static frame.
- R5. Card previews shall activate on pointer hover or keyboard focus on pointer devices, and via tapping controls or the `LIVE`/`STANDBY` status control on touch and keyboard interfaces.
- R6. Canvas animation loops shall also pause whenever the active card is scrolled out of the viewport or hidden, resuming seamlessly once visible again.

**Swarm Rebuild, Deep Links & Accessibility**

- R7. Adding card-surface previews shall not modify `SwarmRebuildOverlay` cursor pacing, stage delays, or omission of any `"Replay build"` control (session-settled: user-directed — chosen over replayable intro animations to preserve the portfolio's entry cadence).
- R8. Card preview regions shall hold reserved layout geometry before `SwarmRebuildOverlay` measures target bounds and ignore hover/click activation until their card content stage is revealed.
- R9. Under `prefers-reduced-motion: reduce`, continuous canvas particle animation shall freeze on an initial crisp frame while interactive parameter controls, counters, sliders, and status toggles remain responsive.
- R10. Deep links carrying `focusedProjectId` from `#about` or `#experience` shall activate that card's preview cleanly without displaying unbuilt wireframe artifacts behind the open Case Study dialog.

### Key Decisions

- K1. **Playable micro-controls on card faces over passive animated thumbnails** — Hoisting existing compact controls immediately proves functionality on `/projects` while Case Study holds full multi-view stages and architectural highlights. Governs R1, R2, R3.
- K2. **Single active simulation slot** — Limiting live animation frames to one hovered, focused, or user-activated card at a time bounds GPU/battery usage across six heterogeneous cards. Governs R4, R5, R6.
- K3. **Keep Swarm pacing untouched and exclude search/terminal overlays** (session-settled: user-directed — chosen over replay buttons and keyboard command bars to fit the portfolio's direct visual navigation). Governs R7, R8.
- K4. **Native accessible range inputs inside FinTeens previews** — Styling native `<input type="range">` controls preserves keyboard arrows, touch drag, and `:focus-visible` outlines while matching site accent tokens. Governs R2, R9.

### Key Flows

- F1. **Visitor explores `/projects` cards**
  - **Trigger:** Visitor navigates to `/projects` and `SwarmRebuildOverlay` reveals card stages.
  - **Steps:** Visitor hovers, focuses, or taps inside a card's preview box -> that card promotes from `STANDBY` to `LIVE` -> previously active sibling demotes to `STANDBY` -> visitor interacts with view chips, sliders, or steppers -> clicking "Case Study" opens `ProjectDetailDialog` with full detail.
  - **Covered by:** R1, R2, R3, R4, R5, R8

- F2. **Deep-linked navigation from Home to `/projects`**
  - **Trigger:** Visitor clicks a project link on `#about` or `#experience` passing `focusedProjectId`.
  - **Steps:** Navigation switches to `/projects` -> target card highlights and sets active preview -> Swarm settles cleanly so no wireframe remains trapped behind the open Case Study dialog -> closing Case Study keeps the highlighted card ready for interaction.
  - **Covered by:** R8, R10

### Acceptance Examples

- AE1. **Covers R4, R5**
  - **Given** `/projects` has finished Swarm rebuild on desktop with `AAVARTA` active (`LIVE`),
  - **When** the visitor hovers `Ghost Queue` or focuses its `Serve Next` button,
  - **Then** `AAVARTA` returns to `STANDBY` and cancels its `requestAnimationFrame` loop while `Ghost Queue` becomes active.
- AE2. **Covers R7, R8**
  - **Given** `SwarmRebuildOverlay` starts rebuilding cards under `Filter: All`,
  - **When** card preview containers render in wireframe stage,
  - **Then** each container already occupies its full height and rejects hover activation until its `content` stage unlocks.
- AE3. **Covers R9**
  - **Given** the OS enables `prefers-reduced-motion: reduce`,
  - **When** the visitor activates `AAVARTA` and switches between `Natural RGB` and `Current flow`,
  - **Then** the canvas redraws statically with updated colors without starting a continuous animation loop, and every interactive button remains clickable.

### Scope Boundaries

- Remaining ideation items across `#education`, `#experience`, `#about`, `#connect`, and site-wide pointer borders / Vernier rail are deferred to their own plans.
- External live iframes, backend telemetry fetches, terminal/command-palette overlays, and Swarm `"Replay build"` triggers remain outside scope.

### Sources / Research

- [ProjectsPage.tsx](src/components/projects/ProjectsPage.tsx) — current filterable 6-card grid, Swarm rebuild trigger, and `focusedProjectId` dialog effect.
- [ProjectPreviewStage.tsx](src/components/projects/ProjectPreviewStage.tsx) — all six existing interactive preview implementations (`AavartaPreview`, `EarthLensPreview`, `HealthGridPreview`, `GhostQueuePreview`, `FinTeensPreview`, `KavachaPreview`).
- [SwarmRebuildOverlay.tsx](src/components/projects/SwarmRebuildOverlay.tsx) — DOM rect queries (`content`, `tags`, `links`) and untouched `700 + (i - 1) * 520` timing cascade.
- [ProjectDetailDialog.tsx](src/components/projects/ProjectDetailDialog.tsx) — native `<dialog closedby="any">` Case Study presentation.
