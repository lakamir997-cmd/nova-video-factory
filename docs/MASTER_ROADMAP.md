# NOVA Video Factory — Master Roadmap

Last reviewed: 2026-12-01  
Baseline branch: `main`  
Baseline commit: `f6f04cffbfe7db2983b193d18a7e912fdfbfb6af` (PR #54)

## Product boundary

This repository builds **educational motion graphics** for vertical short-form videos. Its visual language is typography, diagrams, charts, icons, UI panels, geometric forms, cards, labels and designed objects. Characters are not the default visual subject.

Story animation, character rigs, acting, dialogue scenes and cinematic story production are explicitly outside this repository. Any future story-animation product must be a separate project/repository.

## Non-negotiable engineering rules

1. Preserve working engines; changes are additive unless a replacement is deliberately tested and approved.
2. Develop on a feature branch and use a pull request. Never push feature work directly to `main`.
3. A green build proves only the checks that ran. It does not prove visual or audio quality.
4. Do not mark an item DONE until implementation, production-path integration, failure behavior, tests and required output inspection all pass.
5. Never call ElevenLabs or another paid/credit-consuming provider without explicit approval for that specific run.
6. Silent output remains the generic production default.
7. Every production run must use an isolated workspace. Preserve the final deliverable and minimal operational receipt; remove temporary generation context.
8. Keep this roadmap and the integration plan aligned with the actual code and workflows after every major merge.

## Status definitions

- **DONE** — implementation and required acceptance evidence are complete.
- **PARTIAL** — a real foundation or subcomponent exists, but integration or acceptance is incomplete.
- **TODO** — not implemented.
- **BLOCKED** — cannot be completed without a credential, explicit approval, external dependency or user decision.
- **OUT OF SCOPE** — intentionally excluded from this repository.

## Master work table

| Order | Workstream | Deliverable | Status | Evidence / remaining acceptance |
|---:|---|---|---|---|
| 1 | Governance | Keep roadmap, integration plan and PR evidence synchronized | PARTIAL | PR #37 synchronized documentation after PR #36; this PR updates the baseline and records technical QA hardening. |
| 2 | Scenario engine | Brief → scenario generation, schema validation and topic/key-point checks | DONE (engine/CI) | Scenario writer and validators are present; production use still depends on configured LLM secrets/variables. |
| 3 | Visual direction | Scenario beats → scene-level visual direction, semantic anchors and reusable style profiles | PARTIAL | Visual Director and semantic motif validators run in CI; PR #55 adds typed profiles for all seven styles and connects palette, motif and composition grammar. Remaining: richer semantic object selection, layer arrays/multi-instance rendering, and visual acceptance. |
| 4 | Renderer | DynamicScenario → Remotion MP4 and GitHub artifact | PARTIAL | Generic workflow and full 45-second fixture render exist. A fresh-topic production run and human visual acceptance are still missing. |
| 5 | Composition | Style/role-driven scene composition presets and safe-area checks | PARTIAL | PR #40 merged: decoration bounds, safe-area containment, title/subtitle/semantic collision checks, epsilon-safe edge comparisons, 42 style/role combinations plus boundary/overflow regressions. Adaptive placement and broader rendered variety remain. |
| 6 | Motion language | Camera/object choreography, meaningful transitions, depth and pacing | PARTIAL | PR #36 adds deterministic reusable motion sampling and graphic primitives (floating shapes, orbit rings, node paths, stacked bars, focus target, progress track). The showcase renders, but visual composition is not accepted; advanced choreography/transitions remain. |
| 7 | Visual reference system | Translate motion-graphics references into a reusable professional design system | PARTIAL | PR #55 defines seven typed style profiles, palette families, graphic motifs, composition families, hierarchy, depth and movement axis; Director, Composition Planner and Renderer consume the shared profile. Remaining: richer per-scene semantic grammar, expanded graphic primitives and human visual acceptance. |
| 8 | Persian typography | Licensed font, shared RTL configuration, text hierarchy and layout validation | PARTIAL | PR #46 migrates Visual Director, ExamNight and Graphic Motion showcase episodes to the shared `PERSIAN_FONT_FAMILY`; validation enforces no legacy hardcoded Vazirmatn family. Fixture contact sheets were inspected. Mixed-script shaping, measured line bounds and fresh-topic visual acceptance remain. |
| 9 | Narration timing | Rhythm timeline and external word-timestamp ingestion | PARTIAL | Timing model and timestamp ingestion exist; no automatic forced-alignment engine or audio-driven timing proof. |
| 10 | Audio | Optional Persian voice, SFX, mixing and muxing in generic production workflow | PARTIAL | Separate explicitly approved ElevenLabs demo workflow and SFX helper scripts exist. Generic `create-video.yml` is silent and has no voice/SFX/mixer stage. No paid call without per-run approval. |
| 11 | Technical QA | Validate dimensions, frame rate, duration, integrity, codec, container and audio mode | PARTIAL | PR #42 adds measured-silence validation (≤ -60 dBFS) and audible-track rejection; PR #44 explicitly installs system FFmpeg/ffprobe in CI and production workflows. Exact-head tests and fixture decodes pass. Fresh-topic production artifact verification remains outstanding. |
| 12 | Visual QA | Contact sheets/video inspection and documented human approval | PARTIAL | PR #44 generates contact sheets for CI acceptance and generic production artifacts. Fixture contact sheets were inspected; this exposed and PR #48 fixed an orbit-ring/title overlap in the Graphic Motion showcase. A fresh-topic production video and documented human approval are still missing. |
| 13 | Production isolation | Unique run/attempt workspace and topic-contamination validation | DONE (implementation/CI) | Generic production workflow uses `out/runs/<run-id>-<attempt>`; brief/scenario guards run before render. |
| 14 | Cleanup | Preserve deliverable/receipt while wiping temporary run context on success and failure | PARTIAL | PR #50 adds real GitHub-runner success cleanup proof to PR CI. A separate manual workflow now exercises an actual failing step, `if: always()` cleanup and attempt-bound receipt verification; that manual workflow still needs one successful dispatch. |
| 15 | Dependency reproducibility | Lockfile committed and all active workflows use deterministic installation | DONE (lockfile + workflow migration/CI) | `package-lock.json` v3 is on main; all four active workflows use `npm ci`; clean install and exact-head scenario CI passed. Individual production dispatches remain part of production acceptance, not dependency-lockfile acceptance. |
| 16 | Orchestration | One reliable entry point, status, cancellation, idempotency and safe retries | PARTIAL | Generic video creation is manually dispatched through GitHub Actions; no complete request queue/status/retry layer. |
| 17 | Delivery | Deliver approved final MP4 to Telegram | TODO | GitHub Actions artifact upload works; Telegram delivery is not implemented. |
| 18 | End-to-end acceptance | Two different fresh topics, isolated runs, QA, optional audio and final delivery | TODO | No complete fresh-topic production chain has passed visual acceptance; second-run isolation and real cleanup proof are still required. |
| 19 | Scope boundary | Keep story/character production out of this codebase | DONE — product decision | PR #34 removed the story/character pipeline and its registrations/workflows from the active repository. |

## Verified repository baseline after PR #36

- Main is based on merge commit `7498baff068507c36129563be3e417498a8b51fd` (PR #37).
- Active workflows at this baseline: `create-video.yml`, `generate-scenario.yml`, `render-mindora-exam-night.yml`, and `scenario-engine-check.yml`. The Mindora exam-night workflow is a separate, explicitly approved voice/demo workflow; it is not the generic production path.
- Generic `create-video.yml` accepts a topic, audience, duration, key points and tone; makes one scenario-generation request; aligns the title without another model call; validates the run; renders `DynamicScenario` silently; uploads the MP4, technical QA report and minimal manifest only after successful QA; on failure it uploads diagnostics without the MP4; and invokes run cleanup in an `always()` step.
- The generic production workflow therefore has a connected brief-to-render/artifact path, but it is not yet a visually accepted end-to-end product. It requires configured LLM credentials and has no Telegram or generic audio mixer. PR #38 adds the production technical QA report and success-gated artifact publication; production-run evidence remains outstanding.
- PR #32 added a full 45-second `DynamicScenario` fixture acceptance render to CI. This is render/CI evidence, not visual approval of a newly generated topic.
- PR #33 added semantic radar motif behavior and related validation. Semantic motifs are graphic devices, not a story-animation subsystem.
- PR #34 removed story/character source modules, story workflows and registrations from the active product.
- PR #36 added reusable deterministic graphic-motion primitives and a showcase composition, registered a dedicated validator, and added the showcase render to CI. The generated showcase MP4 was inspected and judged visually poor; it is retained as a technical proof only, not visual acceptance.
- The generic renderer uses `DynamicScenario`; its default preview props still reference the exam-night fixture. The generic production workflow passes the generated scenario as props.
- Composition presets exist for seven visual styles. They are a foundation, not proof of varied, collision-free professional layouts in final video.
- Shared Persian typography configuration and the bundled Vazirmatn Variable font exist. Remaining migration and visual review are incomplete.
- The generic production workflow is silent by default. A separate Mindora demo workflow can call ElevenLabs only when its explicit approval input is true.
- Cleanup regression tests cover idempotency, absent paths, simulated failures, separate workspaces, permanent asset preservation and symlink rejection. A real production runner success/failure cleanup test has not yet been evidenced.
- PR #39 merged as `edb21eafd8cc321265b74d10522204f9dbf0a62f`: `package-lock.json` (lockfileVersion 3) is committed, all four active workflows use `npm ci`, clean `npm ci --ignore-scripts` passed, and exact-head scenario-engine CI passed.
- PR #40 merged as `936e7088324517425de006c93dd5afd6ec23ea68`: safe-area validation now includes decoration, uses `1e-9` tolerance for IEEE-754 boundary rounding, and checks all 42 style/role combinations plus exact-boundary acceptance and real-overflow rejection. Exact-head CI passed; the four fixture MP4s passed full decode and were frame-sampled. This is fixture evidence, not fresh-topic visual acceptance.
- PR #42 merged as `d2782d28eb52e2e022f1e58dce6bb30df27a707c`: silent-audio QA now measures encoded audio level instead of rejecting any audio stream; four fixture tracks measured -91 dBFS, and tests prove audible audio is rejected in silent mode and silence is rejected in audio mode.
- PR #44 merged as `a0be179b899dc6284ac5106f7c8c076c1a90b04f`: contact-sheet generator and regression tests added; contact sheets are included in generic production artifacts and the CI acceptance artifact. Both CI and production workflows explicitly install FFmpeg/ffprobe. Fixture contact sheet generated and inspected; no production visual approval claimed.
- PR #46 merged as `605ffaeb64c97540d7187f20e69096c664436860`: remaining Visual Director, ExamNight and Graphic Motion showcase episodes now use the shared Persian font family; typography validation enforces the migration. Rendered fixture contact sheets were inspected; this is not fresh-topic production acceptance.
- PR #48 merged as `8fb3975ee6159eb9a61b8798aca4e1da2eef683f`: fixed the absolute-positioning error that placed orbit rings over the Graphic Motion showcase heading. Exact-head CI passed and the rendered showcase contact sheet confirmed the heading is clear.
- PR #50 merged as `66521ab2cafd36a8f56b8e7acb5bfe7dd097b8c8`: added runner-level success cleanup verification and a separate manual failure-proof workflow. The manual workflow uses a real failing step, `if: always()` cleanup and a dependent verifier with run/attempt-bound proof receipt; it has not yet been dispatched.
- GitHub Actions artifact upload is available. Telegram delivery is absent.
- No full fresh-topic production MP4 has been visually accepted by a human reviewer.

## Execution order

### Phase 1 — Documentation and baseline integrity
- Keep the roadmap and integration plan synchronized with actual files/workflows.
- Record evidence separately for implementation, CI, production integration and visual/audio review.

### Phase 2 — Professional motion-graphics visual system
- Audit the actual renderer, composition presets, typography and semantic visual components.
- Define reusable composition families and clear rules for hierarchy, negative space, balance and scene variety.
- Implement meaningful transitions and object choreography rather than relying on generic fades/slides.
- Add graphic depth/parallax only where it improves comprehension.
- Render representative scenes and inspect the actual video/contact sheets before acceptance.

### Phase 3 — Persian typography acceptance
- Finish centralizing typography and migrate remaining components.
- Verify RTL shaping, mixed Persian/Latin text, line breaks, font weights, spacing and safe margins.
- Inspect animated text at normal playback speed and at frame level.

### Phase 4 — Motion Director and QA
- Improve semantic selection of visual grammar, composition and movement.
- Add collision/overflow/readability checks and technical media validation.
- Add contact sheets and a human visual-approval gate.

### Phase 5 — Production reliability and integrations
- Deterministic dependency installation completed in PR #39: lockfile committed, all four active workflows migrated to `npm ci`, clean install and exact-head scenario-engine CI passed.
- Prove production cleanup after both successful and failed real runs.
- Add complete run status/error/retry behavior and Telegram delivery.
- Keep audio optional, silent-safe and separately approved.

### Phase 6 — End-to-end acceptance
- Run at least two different fresh topics through the generic pipeline.
- Verify topic isolation, final MP4 properties, visual quality, cleanup and artifact delivery.
- Only then mark the generic production chain accepted.

## Change log

- 2026-12-01 — PR #38 in progress: hardening technical QA with explicit MP4 brand validation (QuickTime rejection), full FFmpeg video decoding, regression tests for decode/container failures, and success-gated final MP4 publication. Production-run QA evidence is still pending.

- 2026-11-30 — PR #31: production cleanup was scoped to the current run workspace.
- 2026-11-30 — PR #32: full 45-second DynamicScenario fixture acceptance render and artifact upload added to CI.
- 2026-11-30 — PR #33: semantic radar motif and validation added.
- 2026-11-30 — PR #34: repository scope narrowed to motion graphics; story/character workflows, registrations and modules removed.
- 2026-11-30 — Post-PR #34 audit: this roadmap was reconciled against the live main branch, active workflows, package scripts, Visual Director, composition planner and typography/QA workflow. Outstanding visual, production and cleanup acceptance gaps are explicitly retained.
- 2026-12-01 — PR #36: reusable graphic-motion primitives and deterministic motion sampling added; CI render succeeds, but showcase visual quality remains unaccepted.

- 2026-12-01 — PR #39 merged: `package-lock.json` v3 committed; all four active workflows migrated to `npm ci`; clean-install verification and exact-head scenario-engine CI passed. Temporary bootstrap workflow removed. 
- 2026-12-01 — PR #40 merged (`936e7088324517425de006c93dd5afd6ec23ea68`): composition decoration safe-area checks, floating-point edge tolerance and 42-case/boundary regression matrix. Exact-head CI and fixture video decode passed; visual fixture sampling is not production visual acceptance.
- 2026-12-01 — PR #42 merged (`d2782d28eb52e2e022f1e58dce6bb30df27a707c`): corrected silent-mode audio QA to accept absent or measured-silent tracks (≤ -60 dBFS), reject audible leakage, and require audible audio in audio mode. Exact-head CI passed.
- 2026-12-01 — PR #44 merged (`a0be179b899dc6284ac5106f7c8c076c1a90b04f`): added deterministic FFmpeg contact sheets, tests, production/CI artifact integration and explicit FFmpeg/ffprobe installation. The fixture contact sheet was generated and inspected; visual acceptance remains pending.
- 2026-12-01 — PR #46 merged (`605ffaeb64c97540d7187f20e69096c664436860`): migrated remaining fixture/showcase episodes to the shared Persian font family and extended static typography validation. Exact-head CI and rendered fixture sampling passed.
- 2026-12-01 — PR #48 merged (`8fb3975ee6159eb9a61b8798aca4e1da2eef683f`): moved showcase orbit rings into a dedicated positioned region to prevent heading overlap. Exact-head CI and contact-sheet visual inspection passed.
- 2026-12-01 — PR #50 merged (`66521ab2cafd36a8f56b8e7acb5bfe7dd097b8c8`): added actual GitHub runner success cleanup proof to PR CI and a separate manually dispatched failure-path proof workflow; failure-path execution is pending.
