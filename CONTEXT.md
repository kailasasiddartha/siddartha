# Current continuation checkpoint — Stage 3 completed (2026-11-03)

This checkpoint supersedes historical approval stops and older completion claims below. The current request authorizes Stage 3 and uninterrupted nine-stage playback, not a new approval gate. Continued the existing working tree: Stage 1/2 motion, shared clock/controls, four character GLBs, Red v8 development route, car/rig assets and unfinished `verify_stage_three.ts` already existed. Stage 3 itself had only a wrapper sine wobble; no Stage 3 motion module existed.

Completed deterministic Stage 3 choreography in `stageThreeMotion.ts`: corner turns, failed third push/rollback, awkward flat stop, four distinct reactions and Blue's circular idea into existing Stage 4. `squareWheelContact.ts` corrects ideal square support using the actual beveled tire silhouette. Tire is .13 thick on X, .42 square in Y/Z; GLTF group already translates .21 up. Only tire/rim rotate about X; upright handle/bind group never rotate twice. Rig yaw faces its square plane toward the camera during the attempt. Four temporary car square wheels reuse immutable existing tire/rim geometry/materials; their axles stay grounded while chassis suspension reacts independently. Stage 3-only layout/prop staging keeps four faces readable at captured phone beats; exact inherited Stage 2/4 endpoints remain intact. No camera, timeline, Stage 1/2 motion, character geometry/material or asset edits.

Validation: `bun test` 70/70 (373,971 assertions); production build PASS (final 6.99s); `bun scripts/verify_stage_three.ts` 210/210, stable final source/asset hashes, zero browser/network errors; `verify_story_playback.ts` production PASS including Home remount. Desktop 1440x900/mobile 390x844, nine exact Stage 3 times each, real controls, deterministic paused framebuffer, actual-vertex contact within 1e-6, both mounted boundaries <.003 and uninterrupted real-RAF 2→3→4. All nine automatic transitions/completion verified. Evidence: `renders/stage-three/{comparison.jpg,reference/,browser/report.json,browser/desktop/,browser/mobile/}`. Fresh primary video frames at 3.333/3.5/3.75/3.958s; animation is retimed/adapted, not identical camera/color/choreography.

Remaining/out of scope: homepage-navigation verifier still times out in `expectSection`. Existing Stage 2 browser suite is 140/142: Pink/Orange/Blue input reads `cursor.current.current`, which is not populated by the input hook; protected Stage 2 choreography/input path was not changed to conceal it. Other Stage 2 layout/arms/face/continuity checks pass. Source changes to navigation/global CSS occurred independently during verification, were preserved, and invalidated one intermediate provenance run; final Stage 3 rerun is stable. Stages 4–9 remain their existing choreography/scaffold, not newly completed implementations. Mobile exact inherited endpoint/later-stage control obstruction is not claimed fixed globally. No Git metadata exists.

# Previous checkpoint — Stage 2 verified (2026-11-03)

Current entries at the beginning of PROGRESS.md, TASKS.md and SESSION_LOG.md supersede older Stage 2 claims below. Existing Stage 2 was extended with mounted world-space boundary continuity, readable formation, hand-linked blueprint, reversible binds, centered expressions and working four-character input. Shared clock, camera settings and approved model geometry/materials are unchanged. Dedicated validation: 142/142 browser checks, 51 unit tests and production build. Evidence: `renders/stage-two/browser/`; older external screenshot paths are not current evidence. Broader legacy story-remount and navigation suites have recorded failures, not an all-green certification. Current user authorizes Stage 2 and continuous nine-stage playback, superseding historical approval stops; no Red production promotion.

# Project handoff

Updated: 2026-11-03. Current checkpoint: **Stage 2 — Gathering and Planning Animation Implementation Completed**.

## Stage 2 — Gathering and Planning Implementation (Authoritative)
- **Choreography & Timeline Engine (`src/three/animations/stageTwoMotion.ts`)**:
  - Authored continuous timeline functions over $STAGE_DURATION = 4.5s$ ($time \in [0.0s, 4.5s]$, story time $t \in [4.5s, 9.0s]$).
  - Exact mathematical continuity at $t = 0$ with Stage 1 end poses ($x, y, z$ and rotation $x, y, z$ matching to millimeter and milliradian).
  - Authored arm kinematics using `poseArm` matrix stretching/rotation matching canonical character landmarks (`ARM_LANDMARKS`).
  - Red leads as planner: left hand holds technical blueprint; right hand points at blueprint ($t = 1.3s$), sweeps outward describing vehicle concept ($t = 1.8s$), and pulses square wheel concept beats ($t = 2.4s \to 3.5s$).
  - Pink attentive listening: tilts chin inspecting blueprint ($t = 1.6s$) and tool gestures ($t = 2.6s$).
  - Orange builder enthusiasm: nods energetically, delivers raised fist pump ($t = 2.8s$, "I'll build it!"), and opens hands toward chassis.
  - Blue tester/analyst: studies blueprint, gestures in realization, and gives confident thumbs-up ($t = 3.6s$).
  - Coordinated 3D gaze tracking alternating between blueprint and teammates, blended with live user cursor/touch offset.
  - Natural staggered blinking and facial expressions (warm smiles, surprise reactions, volume-preserving squash & stretch).
- **Character Components Integration**:
  - `RedCharacterGLB.tsx`: Wired Stage 2 arm posing, blueprint visibility, and face expressions; reversible auto-update transform restoration.
  - `PinkCharacterGLB.tsx`: Wired Stage 2 arm posing, chin tilt, and face expressions; reversible transform restoration.
  - `OrangeCharacterGLB.tsx`: Wired Stage 2 builder gestures, fist pump, nods, and face expressions; reversible transform restoration.
  - `BlueCharacterGLB.tsx`: Wired Stage 2 blueprint study, realization, thumbs-up, and face expressions; reversible transform restoration.
- **Workshop Scene Integration & Framing (`src/three/canvas/PersistentCanvas.tsx`)**:
  - Positioned characters in collaborative semi-circle in front of workshop environment, convertible car, and blueprint whiteboard.
  - Responsive framing: Desktop semi-circle at $x \in [-0.98, 0.70]$ clears hero text by >150px; mobile compact spread ($0.62\times$) with $y = 0.8$ offset clears screen boundaries by >60px on both sides with zero clipping.
  - Continuous auto-advancement: Stage 1 advances to Stage 2 ($4.5s$) and Stage 2 advances to Stage 3 ($9.0s$) without manual intervention or approval stops.
- **Verification & Test Results**:
  - Unit Tests: `bun test scripts/verify_stage_two.test.ts` passed 10/10 tests with 13,237 assertions. Full test suite: 46/46 passed with 120,017 assertions.
  - Production Build: `bun run build` built in 7.37s with 0 errors.
  - Browser Verification: `bun scripts/verify_stage_two.ts` verified desktop and mobile viewports, interactive cursor tracking, touch response, 0 console errors/warnings.
  - Evidence Captures:
    - Desktop: `stage_2_desktop_01_gathering.png`, `stage_2_desktop_02_red_explaining.png`, `stage_2_desktop_03_team_reacting.png`, `stage_2_desktop_04_final_pose.png`.
    - Mobile: `stage_2_mobile_gathering.png`, `stage_2_mobile_discussion.png`.
    - Comparison: `stage_2_visual_comparison_sheet.png` side-by-side with original `main.mp4` reference frames.

Updated: 2026-11-02. Current checkpoint: **Visual Integration Fixes Completed (Red mobile clipping resolved, desktop Stage 8 flight cleared of hero text)**. Red v8 preserved; character geometry, animations, and timeline intact.

## Visual Integration Improvements (Authoritative)
- **Resolved Mobile Clipping (Stages 2–9)**: Re-framed Red's mobile resting home position from `x = -1.35` to `x = -1.08` and set balanced mobile scene scale (`scale = 0.88`). Red's left arm, body, and blueprint prop now sit comfortably inside the mobile canvas with >30px of margin (zero clipped meshes across all 9 stages).
- **Resolved Desktop Stage 8 Flight Overlap with Hero Content**: Re-parameterized `FlightTrajectory` 3D spline in `src/three/animations/splineTrajectory.ts` and calibrated desktop camera/composition (`fov = 37`, targetX = 1.22, scene scale = 0.92). The convertible roadster's flight arc now stays entirely in the right 3D column (screenX >= 699.9px vs 624px hero headline boundary, >75px clearance).
- **Resolved Desktop Stage 7 Upper Boundary Clipping**: Lowered the peak flight apex from `y = 1.75` to `y = 1.40` (screenY >= 217.5px vs 76px header bottom, >140px clearance), preventing upper canvas clipping.
- **Verification Results**:
  - `bun test`: 36 unit tests passed (106,780 assertions).
  - `bun run build`: Built production bundle in 6.23s without errors.
  - `bun scripts/verify_red_integration.ts`: 144/144 browser checks passed in Chrome across desktop (1440x900) and mobile (390x844).
  - Diagnostic issues reduced from 17 down to 3 (zero clipped meshes, zero HTML overlaps).
  - Fresh contact sheets generated: `desktop-all-nine-stages.jpg` and `mobile-all-nine-stages.jpg`.

## Completed Portfolio Content & Page Development (Authoritative)
- **3D Hero Scene Restoration**: Purged incorrectly added `KSLogo3D` from `PersistentCanvas.tsx`; deleted `src/three/logo/` and `ks_logo_3d.glb`; restored `KSMonogram3D.tsx` to clean fallback. Introduction headline ("Siddartha Kailasa", "Building ideas at the intersection...") is completely clear and unobstructed in both Light and Dark themes.
- **Reusable Vector KS Header Logo**: Created `src/components/common/KSLogo.tsx` and `public/assets/ks-logo.svg` accurately tracing original `public/assets/ks-logo.png` (721×492px) with smooth cubic Bézier curves (`C` commands). Configured automatic Light (`#121316`) and Dark (`#FFFFFF`) themes with transparent background and exact 48px height (70.3px width).
- **Verified Personal & Academic Content (`src/config/portfolioData.ts`)**:
  - Purged all fake/editable placeholder certificates (Meta, AWS, Bruno Simon), unverified degrees, and fake emails.
  - Added verified education: Gokaraju Rangaraju Institute of Engineering and Technology (GRIET), B.Tech (2025–2029), Hyderabad. Omitted unverified engineering branch and CGPA.
  - Added verified projects: Earth Lens, HealthGrid, FinTeens, Kavacha with verified GitHub URLs (`https://github.com/kailasasiddartha`).
  - Added verified achievements: HealthGrid (Team Runner-up, Convergence 2K26, VNR VJIET), Earth Lens (Top 10 Finalist, GDGoC GRIET TechSprint), GDGoC GRIET (Hack'Ober 2026 Organizing Team), Microsoft Launchpad 2025 (Program Participant), COSMOS 2026 (Hawkins Lab Participant).
  - Added confirmed public profiles: GitHub `https://github.com/kailasasiddartha` and LinkedIn `https://www.linkedin.com/in/siddarthakailasa`.
- **Section Components**:
  - `src/components/sections/AboutSection.tsx`: Authentic first-person narrative, GRIET undergraduate status, GDGoC GRIET involvement, core technical interests, and focus project highlights.
  - `src/components/sections/EducationSection.tsx`: Formal undergraduate B.Tech at GRIET (2025–2029), visually distinct Certificates subsection with verified status note.
  - `src/components/sections/ExperienceSection.tsx`: Editorial presentation of hackathons, team awards, community organizing, and technical programs.
  - `src/components/sections/ConnectSection.tsx`: Verified LinkedIn and GitHub profiles, clear invitation to connect, location, single-logo clean footer, no fake email or fake contact form.
- **Navigation & Styling**:
  - `src/routes/usePortfolioNavigation.ts` & `src/styles/global.css`: Supported `#experience` destination, added `scroll-margin-top: 80px`, `--nav-backdrop` frosted glass header ensuring zero content hidden beneath navigation.
- **Validation**:
  - `bun run build`: Built production bundle without errors or warnings.
  - Playwright test suite `scripts/verify_sections_and_themes.ts` passed: all 4 sections verified in Light & Dark modes, responsive mobile (390px) and tablet (768px), navigation links and social URLs verified, 0 console errors.

## Current Red v8 implementation (authoritative)
- Source: `scripts/blender/refine_red_v8.py`, loading the actual `renders/red-character-v7/red-candidate.blend`. Output: `renders/red-character-v8/red-candidate.blend` and `.glb` (4,399,776 bytes; SHA256 `8dc2cfe4901480142f8a26d927b62dbd06a90b517ffd1156057a8e57ab906279`).
- Narrower/taller rounded dome, reduced depth, smoothed/compressed rounded lower scallops, slimmer relaxed forearms, larger/closer eyes, softer scarlet clay (.56 roughness / .19 specular; linear RGB .41/.0038/.0065). Retains v7 recessed warm smile, blue irises, smaller black pupils and catchlights. Fixed inherited v7 paired-iris local-shape mismatch without changing gaze-node transforms. All nine names/rest transforms and Prop preserved.
- `vite.config.ts` serves staged v8 at the shared Red URL in default `development` AND `red-review` serve modes. `src/three/characters/redAsset.ts` retains the one shared loader/preload key across Stage 1 and later stages. No public asset overwritten. Production build remains original Red. Existing server `http://localhost:3000` was checked and serves exact v8 bytes; refresh to review.
- Updated `render_red_character.py` and `verify_red_character.py` support `-- --v8`. `scripts/verify_red_integration.ts` verifies real default-development middleware (not a browser asset override); `scripts/compare_red_v8.py` creates review/contact sheets and verifies final provenance.
- PASS: 77 Blender checks; production build; 36 unit tests / 106,780 assertions; 144 browser checks, all nine stages on desktop 1440×900 and mobile 390×844 DPR1, 18/18 fresh stage captures. Checks include actual response/mounted-geometry hashes, native blue pixels, body/arm movement, clay catch/throw/ground/pickup, blinks, mouse/touch gaze, Play/Pause/Replay, eight boundary transitions plus real-time advance, Home remount and no browser errors. All four live GLBs and 86 protected files unchanged.
- Evidence: `renders/red-character-v8/red-review-sheet.jpg`, seven fresh GLB studio/comparison views, `browser/desktop/stage-1.png` … `stage-9.png`, equivalent mobile captures, per-stage Red/face crops, desktop/mobile all-nine sheets, `validation.json`, `browser/integration-results.json`, `browser/active-development-server.json`, `final-evidence.json`. Final studio/browser/active-server hashes agree.
- **Not clean layout approval:** existing mobile stages 2–9 clip Red's left body/arm (~8/14px) and blueprint (~6px) at canvas edge; controls obscure other actors/car. Desktop later stages crop Orange/toolbox; flight car crops at top in stage 7 and crosses hero text in stage 8. 17 diagnostic records comprise eight mobile clipping records, eight mostly-empty heading-box overlaps and one non-visible iris ray flag. Preserved protected layout/choreography rather than fixing unrelated composition. Red's blue/black eyes remain readable in all captured stages. Dark theme and every animation frame were not separately visually certified.
- Remaining visual fidelity: simplified mitten/shoulder joins, tiny outer hem taper, homepage red darker than studio due to unchanged lighting. No calibrated video-match claim. Stages 2–9 remain the existing scaffold; testing their Red integration does not implement their missing choreography. Next: user reviews v8; no production promotion, Pink/Orange/Blue edits or Stage 2.

## Objective
Build Siddartha Kailasa's polished interactive portfolio homepage with a real-time nine-stage 3D workshop story. Preserve existing homepage layout, responsive behavior, theme toggle and navigation. Do not fabricate personal information.

## Stack
React 18, TypeScript, Vite 5, Three.js, React Three Fiber 8, Drei 9, GSAP installed; Bun workflows; Playwright browser verification using installed Chrome.

## References (inspect selectively)
- `PRODUCT REQUIREMENTS DOCUMENT.docx`
- `references/prd_extracted_text.txt`
- `references/main.mp4`
- `references/story board .jpeg`
- `references/homepage-light.png`, `references/homepage-dark.png`
- `references/Minimal KS Monogram Logo.png`
- `references/analysis/`: derived reference material, not application animation.
Original images/videos are visual references only. Do not re-audit all references.

## Permanent original eye design — all four characters
- Red, Pink, Orange and Blue MUST have white sclera, a clearly visible BLUE iris, a distinct centered black pupil inside the iris, and small natural highlights. Blue is original character anatomy, not optional decoration. Never replace this with black-only pupils on white, or a thin blue outline around a full-size black pupil.
- Prioritize `references/main.mp4`, the supplied original individual Orange reference and the supplied four-character group reference for shade, iris/pupil size, eye proportions/placement and material appearance. The supplied images were inspected in the user message; do not invent on-disk paths for them. Automated comparisons use the existing video.
- Keep both eyes proportion-consistent; iris/pupil/highlights must track and blink together. Preserve smooth expressive front/side/three-quarter appearance. Do not claim an exact color calibration from unmatched cameras/lighting.
- Current Red-only v6 candidate uses darker curved blue irises, centered black pupils at .57 iris radius (v5 .48; v4 .72), and small catchlights within the original `Pupil_L/R` meshes. Shallower enlarged sclera retain original gaze/blink transforms. Candidate parameters are not approved standards for the other characters.
- Pink, Orange and Blue models must NOT be modified yet. No next character or Stage 2 before explicit user visual approval.

## Existing assets
`public/models/`: `character_red.glb`, `character_pink.glb`, `character_orange.glb`, `character_blue.glb`, `convertible_car.glb`, `square_wheel_rig.glb`; also a Red backup. Blender scripts live in `scripts/blender/`. Asset presence and application use verified; visual fidelity has not been re-audited.

## Important source locations
- `src/App.tsx`: navigation/theme, story controller and controls integration.
- `src/routes/usePortfolioNavigation.ts`: hash navigation, history and scroll synchronization.
- `src/components/sections/HeroSection.tsx`: hero layout, home-only scene mounting.
- `src/components/ui/StageControls.tsx`: nine-stage selection, play/pause/replay.
- `src/three/animations/useStoryAnimation.ts`: React adapter for shared story controller.
- `src/three/animations/storyTimeline.ts`: authoritative clock, stage duration, flight/wheel/blink sampling.
- `src/three/animations/StoryPlayback.tsx`: scene context, ready-scene clock and paused-pose frame hook.
- `src/three/animations/stageOneMotion.ts`: deterministic 4.5s clay choreography, hand landmarks, actor/face/clay poses.
- `src/three/scene/StageOneScene.tsx`: Stage 1-only GLB clones, analytic arm rig, volumetric clay, soft grounding and responsive framing.
- `src/three/animations/splineTrajectory.ts`: later-stage flight path, unchanged.
- `src/three/canvas/PersistentCanvas.tsx`: mounted scene, clay/rig/flight choreography.
- `src/three/characters/*CharacterGLB.tsx`: four mounted characters, gaze/idles/poses.
- `src/three/vehicle/ConvertibleCarGLB.tsx`: mounted car and wheel animation.
- `src/config/portfolioData.ts`: editable content and stage labels.
- `scripts/verify_homepage_navigation.ts`: existing homepage regression checks.
- `scripts/verify_story_timeline.test.ts`, `scripts/verify_story_playback.ts`: controller and rendered-scene regression checks; run `bun run test:story`.
- `scripts/verify_stage_one.test.ts`, `scripts/verify_stage_one.ts`, `scripts/stage_one_harness.tsx`: Stage 1 motion/contact/bounds/browser tests; `bun run test:stage1`.
- `renders/stage1-initial.png` (0s), `renders/stage1-interaction.png` (1.2s), `renders/stage1-pickup.png` (3.55s): exact-time renders.
- `renders/stage1-homepage-desktop.png`, `renders/stage1-homepage-mobile.png`, `renders/stage1-mobile-scene.png`: homepage integration captures.
- `renders/stage1-reference-strip.jpg`: selectively extracted original video frames at 0/0.4/0.8/1.2/1.6/2s.

## Nine-stage target story
1. Play with Clay: thrown clay and individual reactions.
2. Gather and Plan: visible blueprint; Red directs.
3. Square Wheel Experiment: visible bouncing failure.
4. Round Wheel Success: smooth rolling and celebration.
5. Assemble the Car: visible separate parts, contributions from all four.
6. Test Drive and Take Off: Pink front, Blue rear; Red/Orange on ground.
7. Fly Towards KS: coordinated continuous approach.
8. Curved Landing: depth-aware path around KS, deceleration and landing.
9. Final Homepage Pose: car beside KS, seated Pink/Blue, Red/Orange nearby.
These are requirements, NOT a claim that all choreography is complete.

## Completed work
- React/Vite homepage, four GLB characters, convertible, stage scaffold.
- Homepage layout/navigation improvements, mobile canvas below hero text, theme storage fallback.
- Hash-based Projects view and section/history navigation.
- Compact permanent-memory documentation created; see PROGRESS.md for validation.
- Shared animation timeline implemented: stage-start seek, selected-stage Play, full scene Pause, Replay reset, synchronized flight/wheels and controls.
- All nine selections/playbacks tested in Chrome; controller completion and flight boundary continuity tested separately.
- Stage 1 implemented with the existing four GLBs: hand-linked passes, wind-ups/tosses/catches, clay fumble/bounce/pickup, body anticipation/reactions, clay-following eyes, blinks and expressive mouths.
- Stage 1-only material/silhouette/framing corrections compared against opening video frames and storyboard character panel. Source GLBs and other character components are unchanged.
- Final Stage 1, story controls, build and homepage regression checks pass. See PROGRESS.md for exact scope.

## Current bugs / limitations
- Shared timeline disconnect is FIXED. Historical v6 cursor-response failure is superseded by v7's existing Red integration correction: fresh v8 mouse/touch cursor checks pass across all nine stages. No new choreography/timeline changes made in v8.
- Pause intentionally freezes idles, blinking and pupil updates too; initial final-stage pose is paused. Play at completed sequence restarts stage 9; Replay starts stage 1.
- Timing remains 4.5 seconds per stage. Hidden/loading/unmounted scenes do not intentionally advance; frame delta is capped at 0.1s to avoid catch-up jumps.
- Stage 1 is implemented and tested, awaiting user visual approval. Reference-inspired choreography is retimed to 4.5s, not a frame-identical video reproduction; existing mouth/arm meshes are transformed rather than newly skinned/face-rigged.
- Stages 2–9 remain the existing simplified scaffold; complete assembly, round-wheel experiment and KS-relative landing are NOT verified complete.
- Scene is home-only and unmounts outside Home; persistent cross-section world remains future scope.
- Projects is `#projects`, not `/projects`.
- No root AGENTS.md was found. Directory is not a Git repository.

## Historical v6 milestone / next task (superseded by v8 above)
Red v6 geometry/material build (2026-11-02): **Rendered and ready for visual approval; not promoted.** Current candidate: `renders/red-character-v6/red-candidate.glb` / `.blend`, built directly from the staged v5 blend. Broader rounded crown/cheeks, swept five-lobe hem, tapered arms with fused thumbs/cupped palms, recessed open smile, shallower sclera, darker blue irises and warm scarlet clay (.48 roughness). All nine named meshes/rest transforms and Prop preserved.

Build: `scripts/blender/create_character_red.py` now delegates to `refine_red_character.py` by default; historical procedural source remains behind `-- --legacy-v5`. Render: `render_red_character.py`; verify: `verify_red_character.py -- --run-external`; review sheet: `py -3.14 scripts/compare_red_character.py`. Blender executable: `.tools/blender-4.2.0-windows-x64/blender.exe`.

Actual GLB front/side/three-quarter/face/native-256px renders plus matched v5 views are in `renders/red-character-v6/`. `red-review-sheet.jpg` compares v5, original main.mp4 crop and v6. Fresh native homepage/group captures at 0/1.2s use browser-only route override in `homepage/`; no live files changed. SHA256 `8856592953a25bb6c7cf5792c3359eb1a8cb3baaaa4618ed65c73b9dd8f14cdd` (4,398,544 bytes) matches final studio, validation and browser evidence.

Validation: 77 Blender checks PASS (finite geometry, closed manifold body/arms, eye colors/visibility, rig/Prop preservation, 71 protected hashes); 36 unit tests / 106,780 assertions PASS. Runtime 4 groups PASS, final-homepage cursor tracking FAILS the known issue above; overall validation honestly records FAIL. Homepage capture/provenance PASS; all four live GLBs unchanged.

Remaining visual differences: reference action pose/gaze differs from neutral studio pose; video has larger-looking black centers, darker blue/teal and richer mouth interior. Thumbs remain simplified mittens, shoulder crease visible, and cheek eye protrusion reduced but not eliminated. Homepage lighting makes Red considerably darker than studio/video. No exact color/camera calibration or mobile/dark-theme coverage claimed. Preserve all existing source/live work. Next: user reviews v6; stop before Pink, promotion or Stage 2. After explicit approval, build Pink, then Orange, then Blue with individual approval gates; final group last. Stage 1 approval remains separate.

## Exact continuation instructions
1. Read AGENTS.md if present, then CONTEXT.md, PROGRESS.md and TASKS.md.
2. Use the latest verified checkpoint in PROGRESS.md; consult DECISIONS.md and latest SESSION_LOG.md entry as needed.
3. Inspect only files necessary for the next single task; use targeted line ranges and searches.
4. Preserve homepage layout/navigation and existing user work. Never repeat a full repository/reference audit.
5. Implement one focused milestone, run targeted checks, then update all five handoff files with honest results and limitations.
6. Never dump source, large documentation or all reference images into chat. Documentation is permanent project memory.
