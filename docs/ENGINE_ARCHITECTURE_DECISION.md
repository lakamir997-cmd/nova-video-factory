# NOVA Animation Engine — Architecture Decision

Status: Phase 1 underway. Architecture documented; reusable motion primitives and episode data contract added. Renderer migration is not yet complete.

## Goal
Build one data-driven animation engine for NOVA. Preserve the expressive character acting and interaction quality demonstrated by the earlier StickStage-based video, while adding NOVA's cinematic environments, camera language, Persian ElevenLabs dialogue, and episode-to-episode location variety.

## Audited source
Reference project: https://github.com/tamtree-ai/stick-stage

The public source was inspected in these areas:
- `src/engine/rig/`: Actor/Rig composition, skeleton/joints, gait, pose transitions, toon and shape rigs.
- `src/engine/face/`: brows, eyes, mouth, expressions and visemes.
- `src/engine/director/`: timeline, staging, shot planning, camera, cues and scene compilation.
- `src/engine/props/`: prop drawing, bounds and prop tracks.
- `src/engine/set/` and `src/data/sets/`: reusable environment/set components and palettes.
- `src/data/characters/`, `src/data/poses/`, `src/data/expressions/`: character and acting definitions as data.
- `src/app/skit/SkitComposition.tsx`: data-driven Remotion composition.

## What is worth adopting conceptually
1. **Rigged characters:** separate joints and body proportions from the drawing renderer; support multiple visual rigs (stick, toon, shape) instead of baking one character into a single SVG.
2. **Acting system:** named poses, eased pose transitions, anticipation, walk/run gait cycles, gaze, blinking and expression states.
3. **Face system:** independently controlled eyes, brows, mouth shapes and visemes. Connect mouth timing to ElevenLabs audio alignment when available.
4. **Director/timeline:** scene beats, speaker/listener reactions, cast placement, shot changes, close-ups and camera framing should be represented as structured episode data.
5. **Props and interaction:** reusable prop definitions with positions/tracks and explicit interaction beats.
6. **Reusable sets:** environment catalog and palette/lighting variants, selected per scene.
7. **Validation/QA:** schema validation and checks for safe areas, overlapping actors/props, scene pacing and missing assets before rendering.

## What must NOT be copied blindly
- StickStage's default stick-figure/toon art direction is not automatically NOVA's final visual identity.
- Its Kokoro/local TTS path must not replace NOVA's configured ElevenLabs Persian narration.
- Its caption/overlay defaults must not override NOVA's rule: no on-screen words, captions, speech bubbles or labels unless the episode explicitly requests them.
- Its music path must not override NOVA's no-background-music requirement.
- Its existing comedy-first templates and timing are references, not the default format for all NOVA stories.
- Do not copy its repository wholesale or introduce a second Remotion runtime before dependency and API compatibility checks.

## NOVA constraints to preserve
- Remotion remains the rendering/composition layer for now.
- Persian dialogue is generated through ElevenLabs using the configured GitHub secret/variable; never expose credentials.
- Sound effects and ambience are allowed; background music is disabled.
- Every episode should choose a distinct location and visibly different environment design.
- Episode content should be data-driven (JSON); ordinary new episodes should not require editing renderer source code.
- The renderer must be deterministic per frame and safe for GitHub Actions.
- Mobile-only workflow and free/low-cost infrastructure remain priorities.

## Proposed target architecture
- `src/engine/character/`: rig definitions, skeleton, pose blending, gait, facial expression and viseme adapters.
- `src/engine/acting/`: reusable action clips and transitions (idle, walk, run, turn, look, reach, grab, lift, sit, stand, stumble, fall, recover, point, react).
- `src/engine/props/`: reusable prop catalog and interaction tracks.
- `src/engine/world/`: environment catalog, layered backgrounds, atmosphere and lighting presets.
- `src/engine/camera/`: shot types, tracking, pan, tilt, push-in, close-up and safe framing.
- `src/engine/director/`: scene timeline, blocking, dialogue/reaction timing and shot selection.
- `episodes/episode-XXX.json`: title, topic, style, cast, scenes, location, actions, props, camera, dialogue, SFX and explicit on-screen-text policy.
- `src/episode/NovaEpisode.tsx`: thin Remotion adapter that renders validated episode data; it should not contain episode-specific staging.

## Migration plan
### Phase 1 — Baseline and compatibility
- Keep the current NOVA prototype intact as a fallback.
- Pin the StickStage reference commit and inspect its package/dependency boundaries and relevant source modules.
- Record the exact character/acting features that made the earlier NOVA output successful.
- Verify licenses and dependency compatibility before importing or adapting code.

### Phase 2 — Character and acting foundation
- Implement a NOVA-owned rig and face model inspired by the reference architecture.
- [x] Add deterministic additive acting clips for idle, turn, look, reach, grab, hold, wave, point, react, stumble, fall, recover, sit and stand.
- [x] Layer acting offsets into the articulated rig and exercise reach/react in the isolated two-character composition.
- Build a small verified action set: idle, walk, turn, look, reach, hold, sit/stand and listener reactions.
- Add pose easing, anticipation and gait cycles.
- Add a character test composition with two characters and a prop.

### Phase 3 — Cinematic world and camera
- Build modular, clearly distinct environment presets.
- Add camera tracking, shot changes, close-ups, parallax and layered atmosphere.
- Keep environment and camera definitions data-driven.

### Phase 4 — Episode data and audio
- Define and validate the episode JSON schema.
- Connect Persian ElevenLabs dialogue and audio timing to facial visemes.
- Add SFX/ambience only; reject or omit music tracks.
- Default all text overlays to none.

### Phase 5 — Quality gates and rollout
- Run typecheck, unit/schema tests and Remotion bundle before rendering.
- Render a short two-character interaction test and review it as video, not only still frames.
- Compare against both prior NOVA references; only then replace the current prototype path.
- Add a workflow preflight so syntax/schema failures are caught before paid or slow audio generation.

## Acceptance criteria
- Two or more characters can perform distinct poses and react to each other.
- Walk/turn/reach/hold/sit/stand transitions are smooth and frame-deterministic.
- Face and mouth motion respond to expression and available Persian speech timing.
- A prop can be approached, reached for, held and moved through a scene.
- At least two visually distinct locations render from episode data without changing renderer code.
- No automatic captions, labels, bubbles or background music.
- CI passes typecheck, tests and Remotion bundling before full render.

## Current limitation
This document is an architecture and source audit, not a claim that StickStage has already been integrated. The current NOVA renderer remains a hard-coded prototype until the migration phases are implemented and verified.


## Implementation progress (2026-11-29)
- Added `src/engine/motion.ts`: deterministic pose blending, angle interpolation, walk/run gait sampling, two-bone IK and action easing. These are foundational utilities and are not yet wired into the current hard-coded composition.
- Added `src/episode/episode-types.ts`: TypeScript contracts for locations, character action tracks, shots, props, dialogue, SFX and explicit on-screen text.
- Added `episodes/episode-001.json`: first structured sample episode. It is a data contract example, not yet consumed by the renderer.
- Added `scripts/validate-episodes.mjs` and `npm run validate:episodes`: checks episode JSON structure and NOVA's audio/text constraints.
- Updated the render workflow to run typecheck, episode validation and a Remotion composition/bundle preflight before calling ElevenLabs. This should catch code/data/bundle failures before audio generation, but the workflow itself still needs a successful run to prove the checks pass in CI.
- The existing `NovaEpisode.tsx` remains the current prototype and fallback. Do not claim the new rig, JSON episode or facial/lip-sync system is integrated until a later migration and render review.


## Reference revision pin
The StickStage source audit above was performed against upstream `main` at commit `0adcd765c9ac6eb048b7ff60072a0f1284f93f7a` (retrieved 2026-11-29). Re-check upstream changes deliberately; do not track an unpinned moving branch as a build dependency.


## Character rig implementation progress — 2026-11-29 (second pass)

Added an independent deterministic articulated rig foundation:

- `src/engine/character/rig.ts`: two-arm/two-leg joint model, configurable proportions, gait sampling, reach-target blending through two-bone IK, facing direction and six facial-expression parameter sets.
- `src/engine/character/CharacterRig.tsx`: reusable SVG actor renderer driven by rig joint data. It is a first renderer component, not yet the final art direction.
- The rig is intentionally separate from `NovaEpisode.tsx`; it has not yet replaced the existing prototype character or been connected to episode JSON.
- The rig uses local coordinates and deterministic frame sampling so later shots can replay identically and characters can interact with props.

Next integration gate: run the repository TypeScript check and Remotion bundle preflight, then create a dedicated rig test composition with two actors and a prop interaction before replacing the current prototype. Visual review is required before accepting the art direction.


### Rig test composition

- Added `src/episode/NovaRigTest.tsx`, a separate 6-second test scene with two independently sampled characters, gait entry/exit, facial expression changes, a glowing prop and a reach interaction using two-bone IK.
- Registered it in `src/Root.tsx` as `NovaRigTest`. The production `NovaEpisode` composition and its existing render command remain unchanged.
- This test composition is a technical integration checkpoint, not yet approved as the final visual style. The next required check is a successful TypeScript/Remotion preflight and visual inspection of the rendered test.


## Direction reset — 2026-11-29

The first standalone rig test failed the visual quality gate. A successful render was incorrectly being treated as progress even though the result still looked like a simple SVG puppet. The current custom rig is therefore an experimental motion prototype, not the visual foundation to build the channel on.

### Decision
- Stop adding isolated procedural action names until the actor design and staging pass a visual review.
- Do not replace the whole project with StickStage: its current package is on Remotion 4.0.529 while NOVA is pinned to 4.0.332, and its complete app includes optional subsystems NOVA explicitly does not want.
- Continue a selective, license-compliant adaptation of proven ideas from StickStage (MIT at pinned revision `0adcd765c9ac6eb048b7ff60072a0f1284f93f7a)): layered actor rendering, expressive face channels, pose transitions, props and director-driven shots. Keep upstream copyright/license notices with any copied substantial code.
- Keep NOVA's own constraints: Persian ElevenLabs, no auto captions/labels, no background music, varied locations and low-cost GitHub Actions rendering.

### New visual quality gate
- Added `CharacterRigV2.tsx`: layered limb rendering, outlined shoes/hands, a fuller torso silhouette, eye highlights, gaze offset and deterministic blinking. This is an experimental redesign, not yet approved.
- Added `NovaCinematicGate.tsx`: a 9-second portrait test with three staged camera framings, a layered dusk environment, parallax silhouettes and a two-character prop interaction.
- Registered the composition as `NovaCinematicGate`.
- CI now renders this composition as the review artifact. A passing render only proves the new scene compiles and renders; it does not approve visual quality.
- Next gate: inspect the rendered MP4 for proportions, contact/IK, readable expressions, camera continuity and whether the new actor design is actually a step up. If it is not, revise the design before expanding the engine.
