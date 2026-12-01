# NOVA Video Factory — Master Integration & Connection Plan

Last reviewed: 2026-12-01  
Baseline commit: `f6f04cffbfe7db2983b193d18a7e912fdfbfb6af` (PR #54)

## Product scope

This repository is an educational **motion-graphics-only** production system. It communicates through typography, diagrams, charts, icons, UI panels, geometric forms, cards and designed graphic objects. Story animation, character rigs, acting, dialogue scenes and cinematic story production are excluded and belong in a separate future project/repository.

## Delivery principle

A connection is complete only when real data flows through the upstream and downstream stages, failure behavior is handled, tests pass, and the output is inspected where appropriate. A secret or an isolated helper does not count as a completed integration.

## A. Target production flow

`Topic/Brief → Scenario LLM → Scenario Validator → Motion Graphics Director → Composition Planner → Asset/Font Resolver → Remotion Renderer → Technical/Visual QA → Final MP4 → Artifact/Telegram Delivery → Run Cleanup`

Optional audio is a separate, explicitly enabled branch:

`Narration Text → Approved Voice Provider → Voice Asset → Optional SFX → Audio Mixer/Muxer → QA`

The generic production default remains silent. No paid or credit-consuming provider may be called without explicit approval for that specific run.

Every run must have a unique ID and isolated workspace. A later run must not read prompts, scenarios, generated media or temporary assets from an earlier run.

## B. Live integration inventory

| Order | Connection | Current state | What exists now | Remaining acceptance |
|---:|---|---|---|---|
| 1 | Manual brief intake | PARTIAL / connected | `create-video.yml` accepts topic, audience, duration, key points and tone via workflow dispatch. | Validate input bounds and provide a user-friendly request/status interface. |
| 2 | Scenario LLM provider | PARTIAL / connected | Generic workflow calls the scenario generator once using repository secret/variables. | Verify configured provider credentials and a real fresh-topic run; preserve timeout/error handling and no hidden second call. |
| 3 | Scenario validator | DONE (engine/CI; production path wired) | Scenario generation and production-run validators execute before render. | Keep regression coverage for malformed, irrelevant and contaminated scenarios. |
| 4 | Scenario → Motion Graphics Director | PARTIAL / internal | Scenario beats compile into visual scenes, semantic anchors and art direction. PR #55 adds typed seven-style design profiles and connects the Director's palette selection to the lead style. | Improve content-aware semantic grammar and prove distinct visual direction across varied topics. |
| 5 | Director → Composition Planner | PARTIAL / internal | PR #40 adds safe-area/collision validation and 42 style/role cases. PR #55 makes the shared style profile the source of composition family and movement axis. | Expand adaptive layouts and dynamic object placement; inspect varied renders beyond fixture acceptance. |
| 6 | Composition → Remotion | PARTIAL / connected | Generic workflow renders `DynamicScenario`; PR #55 connects renderer motif selection and accent color to the shared visual design profile. | Improve layout quality, transitions, object choreography and scene variety; representative human visual acceptance remains outstanding. |
| 7 | Asset/font resolver | PARTIAL | Vazirmatn Variable is bundled and shared typography configuration exists. | Complete a formal asset manifest, font usage migration and deterministic missing-asset fallback. |
| 8 | Persian typography | PARTIAL | PR #46 migrates Visual Director, ExamNight and Graphic Motion showcase episodes to shared `PERSIAN_FONT_FAMILY`; static validation rejects legacy hardcoded family declarations. | Verify mixed Persian/Latin shaping, measured line wrapping, safe bounds and animated readability across fresh-topic renders. |
| 9 | Optional voice provider | PARTIAL / isolated workflow | A separate Mindora exam-night workflow has an explicit boolean approval gate for ElevenLabs. | Do not treat it as generic production integration. Add a provider interface and real approved integration only after user approval; silent mode must remain default. |
| 10 | SFX and audio mixer | NOT CONNECTED to generic workflow | SFX helper script exists; generic render has no SFX or mixer stage. | Connect local/reusable sound assets, voice, gain/ducking, duration alignment and muxing behind explicit audio settings. |
| 11 | Technical QA | PARTIAL / production gate wired | Generic `create-video.yml` validates MP4 brands, H.264, dimensions, fps, duration, audio mode and full video decode. PR #42 measures encoded silence (≤ -60 dBFS); PR #44 installs FFmpeg/ffprobe explicitly in CI and production. | CI regression tests pass; live fresh-topic production artifact verification remains required. |
| 12 | Visual QA | PARTIAL | PR #44 generates contact sheets for CI acceptance and generic production artifacts; PR #48 fixed an overlap exposed by fixture contact-sheet review. | Inspect fresh-topic production videos and record human approval. Artifact existence or fixture review alone is not production acceptance. |
| 13 | Artifact storage | CONNECTED | Generic workflow uploads final MP4 and a minimal operational manifest as a GitHub Actions artifact. | Retention and download UX can be improved; ensure temporary prompt/scenario data is not uploaded. |
| 14 | Telegram delivery | NOT CONNECTED | No Telegram delivery step exists in the active generic workflow. | Deliver only after QA, keep bot token in secrets and return delivery status. |
| 15 | Run isolation | DONE (implementation/CI) | Generic workflow creates `out/runs/<run-id>-<attempt>`; production validator checks brief/scenario consistency. | Verify isolation in two consecutive real production runs with different topics. |
| 16 | Run cleanup | PARTIAL | PR #50 adds runner-level success cleanup proof in PR CI and a manual failure-proof workflow that runs a real failing step, `if: always()` cleanup and a dependent receipt verifier bound to run ID/attempt. | Dispatch the manual failure-proof workflow once and inspect its proof artifact; retain only intended final artifact/receipt. |
| 17 | Orchestration and retry | PARTIAL / manual | GitHub Actions workflow dispatch is the current entry point. | Add clear run status, cancellation, idempotency, concurrency and safe retry semantics. |
| 18 | Dependency installation | DONE (lockfile + workflow migration/CI) | `package-lock.json` v3 is on main; all four active workflows use `npm ci`; clean install and exact-head scenario CI passed. | Keep the lockfile synchronized whenever dependencies change; production dispatch validation remains tracked under end-to-end acceptance. |

## C. Implementation sequence

### Phase 1 — Complete the visual production core
1. Define the visual-plan contract for graphic layers, semantic objects, typography, composition, transitions and timing.
2. Upgrade the composition planner so scene layouts are meaningfully varied and collision-aware.
3. Reusable graphic primitives are now implemented by PR #36; continue with composition-aware placement and coordinated object choreography.
4. Implement transitions that preserve directional/semantic continuity rather than generic scene changes.
5. Complete Persian typography and inspect actual rendered text at playback speed.
6. Run representative renders and review the actual MP4/contact sheets.

**Exit gate:** multiple distinct educational topics produce readable, varied, coherent motion graphics with accepted Persian typography and no major overlap/clipping defects.

### Phase 2 — Production QA and reliability
1. Technical media validation and machine-readable QA report are implemented in PR #38; verify exact-head CI and a real production artifact before acceptance.
2. Add visual contact sheets and a mandatory human review step.
3. Dependency reproducibility completed in PR #39: lockfile committed, all four active workflows use `npm ci`, clean install and exact-head scenario CI passed.
4. Verify cleanup on real production success and failure.
5. Prove that two consecutive runs with different topics remain isolated.

**Exit gate:** the same workflow reliably produces a technically valid, visually reviewable artifact and leaves no temporary run context behind.

### Phase 3 — Optional audio
1. Define narration and audio manifests/provider contracts.
2. Test no-cost/local Persian voice options with actual listening review.
3. Add approved voice generation only when explicitly requested for a specific run.
4. Connect SFX, mixing, ducking, fades, duration alignment and muxing.
5. Keep silent mode selectable and default.

**Exit gate:** silent and audio-enabled outputs both pass technical QA; paid services remain gated by explicit per-run approval.

### Phase 4 — Delivery and automation
1. Add Telegram delivery after QA approval.
2. Add status updates, cancellation, idempotency and safe retry.
3. Keep secrets out of logs, source, artifacts and manifests.
4. Consider scheduled/queued production only after manual production runs are reliable.

**Exit gate:** one user request can be tracked from intake through final artifact delivery, with clear success/failure status and safe cleanup.

## D. Security, isolation and provider safeguards

- Store provider keys only in GitHub Actions secrets; never commit them or print them in logs.
- Do not call ElevenLabs or another paid/credit-consuming service without explicit approval for that specific run.
- Default generic output to silent; optional audio must not silently activate.
- Use one scenario-generation request by default. Do not add a second model call without a demonstrated need and explicit design review.
- Keep each run's prompts, scenario JSON, generated voice and intermediate media inside its own workspace.
- Preserve source code, licensed fonts, reusable templates and final user deliverables; remove temporary generation context.
- Upload only the final MP4 and a content-free operational receipt from the generic production workflow.
- CI success and artifact upload are not visual acceptance. Visual acceptance requires inspection of the actual rendered video.

## E. Current verified baseline and limitations

- The generic `create-video.yml` path accepts a new brief, generates one scenario, aligns its title without another model request, validates it, renders `DynamicScenario` silently, runs technical QA, uploads the final MP4 only after QA success (or separate failure diagnostics without the MP4), and invokes cleanup in an `always()` step.
- Scenario generation requires configured repository secret/variables. The workflow source proves the integration path exists; a fresh-topic production run is still required to prove the configured provider and full runtime behavior.
- PR #32 added a full 45-second fixture render to CI. This validates rendering of the fixture, not a new generated topic and not human visual acceptance.
- PR #33 added semantic radar motif behavior and tests.
- PR #34 removed story/character workflows, registrations and source modules. The separate Mindora exam-night voice demo remains a standalone workflow with explicit ElevenLabs approval; it is not part of the generic production chain.
- PR #36 added reusable graphic-motion primitives, deterministic frame-based motion sampling, validation and a showcase render in CI. The showcase MP4 exists and the workflow passes, but its composition was visually judged poor; it is not accepted as a quality benchmark.
- Composition presets and shared Persian typography configuration exist, but actual video-level quality acceptance remains incomplete.
- Generic production output is silent. The generic workflow has no connected voice provider, SFX stage or audio mixer.
- CI uploads fixture MP4 artifacts, but no complete fresh-topic production MP4 has yet been visually accepted.\n- The current technical QA implementation checks MP4 container, H.264 video, 1080×1920 dimensions, 30 fps, expected duration (±1.5 seconds), minimum file size and the declared audio mode; it writes a machine-readable report and blocks the production artifact step when checks fail.
- Cleanup utility regression tests cover idempotency, missing paths, simulated failures, separate workspaces, preservation of permanent assets and symlink rejection. Real production-run cleanup after actual success and failure is not yet evidenced.
- GitHub Actions artifact delivery exists; Telegram delivery does not.
- PR #39 merged as `edb21eafd8cc321265b74d10522204f9dbf0a62f`: `package-lock.json` v3 is committed; all four active workflows use `npm ci`; clean install and exact-head scenario CI passed.

## F. Mandatory completion policy

For every connection or engine upgrade:

1. Inspect the real code, workflow, provider contract and dependencies.
2. Specify input/output contracts, failure behavior, retry behavior, security boundary and acceptance tests.
3. Implement the full scope, including production workflow wiring—not just an interface or helper.
4. Integrate with the immediate upstream and downstream stages.
5. Run unit/contract tests, validators, CI and failure-path tests.
6. Inspect actual visual/audio output when the work affects video or sound.
7. Verify isolation and cleanup where run data is involved.
8. Record branch, PR, commit, CI evidence, artifact inspection and remaining limitations.
9. Mark DONE only when every required criterion passes. Otherwise keep PARTIAL or BLOCKED.

Do not use percentages to disguise incomplete integration. Do not merge a PR with failing, pending or unverified required checks.

- 2026-12-01 — PR #39 merged: deterministic dependency installation is complete; lockfile committed, four active workflows migrated to `npm ci`, clean install and exact-head CI verified.
