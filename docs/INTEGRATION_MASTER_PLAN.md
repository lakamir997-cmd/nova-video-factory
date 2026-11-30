# NOVA Video Factory — Master Integration & Connection Plan

Last reviewed: 2026-11-30
Strategic direction: **motion-graphics-only**. This repository does not contain or invoke story animation, character rigs, character acting, cinematic environments or dialogue-led episodes. A separate story-animation engine/repository may be built in the future.

## Delivery principle

Connect the complete production chain first, using provider interfaces and safe fallbacks. Once every major stage passes data to the next stage, improve the quality and detail of each engine. A connection is not considered complete merely because a secret or API key exists: it must pass a real integration test and produce a usable output.

## End-to-end target flow

`Topic/Brief → Scenario LLM → Scenario Validator → Motion Graphics Director → Asset Resolver → Remotion Renderer → Voice Provider (optional) → SFX/Ambience → Audio Mixer → Technical & Visual QA → Final MP4 → Telegram Delivery → Run Cleanup`

Each run receives a unique ID and a fresh workspace. No scenario, prompt, narration, asset selection, or intermediate file from a previous run may be read as input to the next run. Permanent engine code, licensed fonts, reusable templates, and explicitly approved reusable assets are not run data.

## A. Connections to establish first

| Order | Connection | Input → output | Current state | First integration milestone |
|---:|---|---|---|---|
| 1 | Scenario LLM provider | Brief → validated scenario JSON | PARTIAL / connected | One request per run, configurable endpoint/model, strict timeout/error handling, no cross-run memory |
| 2 | Scenario → Motion Graphics Director | Scenario beats → scene-level visual plans | PARTIAL / internal | Pass meaning, narration cues, style, layout, graphic layers and timing into a stable contract; no character/story beats |
| 3 | Motion Graphics Director → Remotion | Visual plan → rendered frames/MP4 | PARTIAL / internal | Make graphic layers, kinetic type, charts, UI, shapes and transitions data-driven; character/story animation excluded |
| 4 | Asset/font resolver | Scene asset requests → licensed local assets | PARTIAL | Use bundled Vazirmatn first; add an explicit asset manifest and missing-asset fallback |
| 5 | Voice provider interface | Narration text → voice file + metadata | NOT CONNECTED in generic workflow | Silent mode remains default; test free/local Persian option first; paid ElevenLabs requires per-run approval |
| 6 | Sound-effects provider/library | Sound cues → SFX/ambience files | PARTIAL / scripts exist | Connect cue IDs to reusable/local sound assets; no background music unless separately requested |
| 7 | Audio mixer / muxer | Voice + SFX + rendered video → final MP4 | NOT CONNECTED | Add gain, ducking, fades, duration alignment and silent fallback |
| 8 | QA/report connection | Scenario + render + media metadata → pass/fail report | PARTIAL | Verify dimensions, fps, duration, file integrity, audio streams, text bounds and scene coverage |
| 9 | Artifact/storage output | Final MP4 + minimal run receipt → downloadable artifact | CONNECTED for GitHub Actions artifact | Keep final MP4; do not retain prompts/scenario/intermediate production context in the delivery artifact |
| 10 | Telegram delivery | Approved final MP4 → NOVA review chat/channel | NOT CONNECTED | Send only after QA; return delivery status and artifact link; never expose bot token |
| 11 | Run cleanup | Temporary run workspace → wiped | IN PROGRESS (PR #24/#25 merged) | Shared allowlisted cleanup utility is wired into relevant workflows and its regression suite passes; still prove cleanup on real production runner after actual render success and failure |
| 12 | Orchestration/queue | User request → one isolated workflow run | PARTIAL / manual dispatch | Add a single entry point, concurrency/idempotency, clear run status and safe retry |

## B. Build order: connect first, refine second

### Phase 1 — Close the production plumbing
1. Freeze the shared data contracts: brief, scenario, visual plan, asset manifest, narration manifest, audio mix manifest, QA report and delivery receipt.
2. Connect the Scenario LLM to the Motion Graphics Director and renderer without adding extra model calls by default.
3. Connect the asset resolver and bundled font pipeline.
4. Connect the audio-provider interface in silent-safe mode, then connect voice and SFX outputs to a mixer.
5. Connect QA, final artifact storage and Telegram delivery.
6. Add run cleanup and verify clean-run behavior with two consecutive different topics.

**Exit gate:** one manual run can travel from brief to final MP4 and QA report; optional audio and Telegram delivery can be switched on independently; run 2 cannot see run 1's prompt/scenario/intermediates.

### Phase 2 — Upgrade the core engines
- Motion Graphics Director: decide the visual grammar per beat, not merely a color/style label.
- Kinetic Persian typography: phrase/word emphasis, RTL shaping, line breaks, timing, safe bounds and readable motion.
- Graphic motion primitives: paths, lines, shapes, charts, diagrams, cards, UI panels, 2.5D objects, parallax and depth.
- Composition director: asymmetry, negative space, collision detection, hierarchy and scene-to-scene visual variety.
- Transition director: match cuts, directional continuity, shape/typography transitions and pace variation.
- Narration synchronization: use actual voice duration and word/phrase timestamps where available.
- Character layer: excluded from this repository. Do not add character rigs, acting, dialogue scenes or story animation.

### Phase 3 — Production polish and reliability
- Persian voice listening tests and pronunciation controls.
- Sound design mix quality, ducking and clipping checks.
- Render performance, retries, caching of permanent assets only, and deterministic dependency installs.
- Automated visual contact sheets and human approval gate.
- Rebuild the phone-overuse sample with the generic motion-graphics pipeline and inspect the complete MP4.

### Phase 4 — Automation
- Telegram request intake and delivery.
- Job queue, status updates, cancellation and safe retries.
- Optional scheduled production only after manual runs are reliable.
- Usage limits, provider quota handling and cost/credit guardrails.

## C. Connection rules and safeguards

- No paid API or ElevenLabs call without explicit approval for that run.
- Keep provider keys only in GitHub Actions secrets; never write them to source, logs, manifests or artifacts.
- Default to one LLM request for scenario generation; do not add a second model call unless a measured quality need justifies it.
- Never reuse prior run prompts, scenario JSON, generated voice, or intermediate media as hidden context.
- Preserve permanent source code, licensed fonts, approved reusable templates and final user deliverables; wipe temporary generation context.
- Keep a manifest with non-content operational metadata only (run ID, commit, audio mode, completion status).
- A green CI run proves technical checks, not visual quality. Visual acceptance requires inspection of the actual MP4.
- The production path is motion-graphics-only. Character/story animation is excluded entirely and belongs in a separate future engine.

## D. Current verified baseline

- Scenario generation, validation, visual direction, composition planning, Remotion rendering and GitHub artifact upload exist in partial form. PR #27 (merged at `9c1a021845d6a7ee5f9f6b003d47a488a7739877`) fixes abstract-topic validation: topic relevance is checked across the scenario, while each beat must still provide narration, visual concept, subject action and purpose. CI run `46366635546` passed.
- Generic `create-video.yml` produces a silent MP4; voice, SFX and mixing are not connected in that workflow.
- ElevenLabs workflows have explicit approval gates; do not bypass them.
- Telegram delivery is not implemented in this repository.
- The renderer has initial style-specific compositions, but the supplied motion-graphics reference language is not yet fully realized. Character/cinematic compositions are not part of this product.
- Per-run unique workspaces already exist. A shared, allowlisted cleanup utility is wired into the generic video, scenario-only, approved-audio, StickStage demo and rig-test workflows. The cleanup suite now exercises all profiles, idempotency, absent paths, simulated failure cleanup, two independent run workspaces, permanent asset preservation, and symlinked target/parent rejection. CI verifies the suite when cleanup code changes. A real production video workflow run is still required to prove runner-level cleanup after an actual render failure and success; until then, run cleanup remains IN PROGRESS.
- No complete end-to-end video for a fresh non-exam topic has yet been visually accepted.


## F. Mandatory completion policy — no half-finished work

Effective immediately, **no connection, engine upgrade, or integration may be reported as complete or treated as closed while any required part remains unfinished**. Time and number of implementation steps are not reasons to lower the acceptance bar.

For every work item, use this lifecycle:

1. **Inspect** the real code, workflow, provider contract, credentials requirements and downstream dependencies.
2. **Specify** the complete input/output contract, failure behavior, retry behavior, security boundary and acceptance tests before implementation.
3. **Implement** the entire agreed scope, including the production workflow wiring—not just an interface, stub, placeholder, documentation entry or isolated helper.
4. **Integrate** it with the immediately upstream and downstream stages.
5. **Test** unit/contract tests, validators, CI and failure paths. For external providers, run a real integration test only when credentials and user approval are available; otherwise mark the item BLOCKED, not DONE.
6. **Inspect output** where the result is visual or audio. A successful build or smoke render is not visual/audio acceptance.
7. **Verify cleanup and isolation** with consecutive runs and a failure-path run wherever run data is involved.
8. **Document evidence**: commit, PR, CI result, test evidence, artifact inspected, and any remaining limitations.
9. **Close the item only when every acceptance criterion passes.** If one criterion is missing, keep it IN PROGRESS or BLOCKED and do not start dependent work that assumes it is complete.

### Status definitions (strict)
- **DONE:** every acceptance criterion passed, integration is active in the production path, and evidence is recorded.
- **IN PROGRESS:** implementation or verification remains; this is not a usable completed connection.
- **BLOCKED:** requires a credential, approval, external service, or user-provided decision.
- **NOT STARTED:** no implementation has begun.

Do not use percentages to disguise incomplete integration. Report completed subcomponents separately, and state plainly what remains. Preserve working features; upgrades must be additive unless a deliberate replacement is tested and approved. Do not merge a PR with failing, pending, or unverified required checks.

## E. Definition of done for the connection-first stage

A single manual run must:
1. Accept a new topic, audience, duration and key points.
2. Generate and validate a scenario for exactly that brief.
3. produce a motion-graphics visual plan and render the requested vertical MP4.
4. Optionally add approved narration and sound effects, then mux them correctly.
5. Pass technical QA and provide a clear QA result.
6. Deliver the final MP4 as an artifact and, when enabled, to Telegram.
7. Wipe all temporary generation context even on failure.
8. Pass a second run with a different topic without any content leakage from the first run.

Only after this gate should we spend most effort on fine visual details and advanced effects.


## E. Recent verified changes

- PR #24: connection-first integration plan and run-context cleanup policy merged.
- PR #25: cleanup utility hardening and regression tests merged. The suite covers all cleanup profiles, idempotency, absent paths, simulated failure, separate run workspaces, preservation of permanent assets, and symlink rejection. Actual production-run success/failure cleanup remains unverified.
- PR #26: production title anchoring for broad topics merged.
- PR #27: abstract-topic beat validation fixed and merged. The validator no longer requires the literal topic keyword in every beat; aggregate topic relevance, key-point coverage, audience/topic isolation and on-screen text limits remain. Every beat requires narration, visual concept, subject action and purpose. CI run `46366635546` passed all checks and smoke renders. No production MP4 visual acceptance is implied.
- PR #28 and #29 were temporary automated-review configuration/verification work; that reviewer integration is no longer part of the active project.
