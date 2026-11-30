# NOVA Video Factory — Project Plan

## Product scope

Build a low-cost, automated **educational motion-graphics factory** for vertical short-form videos.

This repository is exclusively for motion graphics. It is not a story-animation, character-animation, cartoon, stick-figure, cinematic short-film or dialogue-scene engine.

A separate story-animation engine may be designed later in a separate repository. Do not build, integrate, maintain or invoke that engine here.

## Creative direction

- Educational motion graphics are the entire product: kinetic Persian typography, diagrams, charts, data visualizations, icons, UI panels, geometric shapes, cards, labels and designed objects.
- Every scene must communicate a clear learning point through visual hierarchy, composition and purposeful movement.
- Use varied layouts, asymmetry, negative space, depth/parallax where useful, and motivated transitions.
- Persian RTL shaping, line breaks, font weights, spacing, alignment and safe margins must be production quality.
- No character rigs, actors, stick figures, character acting, dialogue scenes, storyboards or cinematic environments.
- Output is silent by default. Audio/SFX may be added later as optional, explicitly controlled motion-graphics sound design; no paid API call without explicit approval.
- The default deliverable is a 9:16 vertical MP4.

## Core pipeline

`Topic/Brief → Scenario → Validation → Motion Graphics Director → Layout/Composition → Asset & Font Resolver → Remotion Renderer → Technical/Visual QA → MP4 Artifact → Telegram Delivery`

Optional narration/audio is a later independent extension and must never block or silently change the silent default.

## Milestones

1. Stabilize the generic topic-to-scenario-to-motion-plan-to-render pipeline.
2. Build the reusable motion-graphics visual system: composition templates, kinetic typography, graphic primitives, choreography and transitions.
3. Complete Persian typography and visual hierarchy.
4. Add technical QA, contact sheets and human visual approval.
5. Verify isolated consecutive runs and cleanup on success/failure.
6. Connect Telegram delivery and one-tap orchestration.
7. Only after the motion-graphics engine is accepted, consider a separate story-animation project without coupling it to this repository.

## Non-goals (explicitly excluded)

- Character-led stories or animated characters of any kind.
- StickStage, stick-figure, puppet, rig, face, lip-sync, gait or acting systems.
- Cinematic story episodes, screenplay/shot-based dialogue production, character environments.
- Story-animation workflows, demos, tests or render registrations.
- Any migration that mixes a future story engine into this motion-graphics codebase.

## Engineering rules

- Preserve working generic motion-graphics engines and upgrade additively.
- Work on feature branches and use pull requests.
- A feature is complete only after integration, CI, failure-path checks and actual visual inspection.
- Never claim visual acceptance from a green build or smoke render alone.
- Keep per-run workspaces isolated and remove temporary data on both success and failure.
- No paid API or voice generation without explicit approval for that specific run.
- Prefer free/open-source, deterministic, phone-friendly workflows.

## Current status

The generic DynamicScenario/Visual Director/Remotion path is the active foundation. The motion-graphics visual system, typography acceptance, QA, Telegram delivery and production-level end-to-end proof remain incomplete. Story animation is out of scope and must not appear as a pending milestone in this project.
