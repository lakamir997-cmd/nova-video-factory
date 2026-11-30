# NOVA Video Factory

A low-cost, automated **educational motion-graphics factory**. This repository is motion-graphics-only.

## What it creates

- Vertical 9:16 educational motion graphics.
- Kinetic Persian typography and RTL layouts.
- Diagrams, charts, icons, UI panels, cards, shapes and designed graphic objects.
- Scene-specific composition, object choreography, transitions, depth and visual pacing.
- Silent MP4 output by default.

## Explicitly out of scope

No story animation, character animation, stick figures, character rigs/acting, cinematic environments, dialogue scenes or StickStage integration. A separate story-animation engine may be built later in a different repository. Do not add its workflows or source modules to this project.

## Active render path

`Topic/Brief → Scenario → Validator → Motion Graphics Director → Composition → Remotion → QA → MP4`

The active generic composition is `DynamicScenario`. Exam-night material is only a motion-graphics test fixture, not a hard-coded product theme.

## Render from a phone

1. Open the repository's **Actions** tab.
2. Select the generic **Create Video** workflow.
3. Run it with a new topic/brief.
4. Inspect the uploaded MP4 artifact; CI success alone is not visual approval.

## Current limitations

The motion-graphics design system, full Persian typography acceptance, audio (optional), technical/visual QA, Telegram delivery and reliable end-to-end orchestration still require work. Do not mark any of these complete until their acceptance checks pass.
