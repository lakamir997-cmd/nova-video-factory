# NOVA Video Factory — Master Roadmap

Last reviewed: 2026-11-30
Default branch: main

## Working rules

1. Preserve every working engine already merged; upgrades are additive, not replacements.
2. Work on a feature branch and open a pull request. Do not push feature work directly to main.
3. A task is not complete until its acceptance checks pass. Distinguish implemented, CI-tested, and visually reviewed.
4. Never call ElevenLabs or any paid voice/API service without explicit approval for that specific run.
5. Keep each production run isolated. Preserve final deliverables and audit logs; clean only temporary run data.
6. Do not start another full video render until the generic visual renderer, typography, and topic-isolation safeguards are ready.
7. No claim of visual quality based on a successful TypeScript build or smoke render alone.

## Status legend

- DONE: implemented and merged.
- PARTIAL: foundation exists; the required end-to-end behavior is incomplete.
- TODO: not implemented yet.
- BLOCKED: requires user approval, external credential, or a real sample review.

## Master task table

| Order | Workstream | Task / deliverable | Current status | Acceptance criteria |
|---:|---|---|---|---|
| 1 | Baseline & governance | Keep this roadmap current; record branch, PR, commit, CI and visual-review status | PARTIAL | Every work item has an owner/status/evidence; no untracked scope changes |
| 2 | Existing foundations | Scenario writer, schema, planner and validation | DONE | Existing scenario checks continue to pass |
| 3 | Existing foundations | Visual Director scene planning and semantic anchors | DONE | Scene plans validate and remain scenario-driven |
| 4 | Existing foundations | Dynamic scenario → Remotion pipeline and manual GitHub Actions workflow | DONE | Workflow consumes generated scenario JSON and creates an artifact |
| 5 | Existing foundations | Semantic visual motifs | DONE | Motifs derive from scene cues rather than a fixed topic |
| 6 | Existing foundations | Motion/camera director | PARTIAL | Camera moves exist; richer object choreography and layout-aware motion remain |
| 7 | Existing foundations | Narration rhythm and external alignment ingestion | PARTIAL | Estimated timing and timestamp ingestion exist; no audio waveform/forced alignment engine |
| 8 | Scope boundary | Story animation / character rig engine | OUT OF SCOPE — separate future project | No character-led storytelling, character rigs, acting systems or cinematic episode pipeline in this motion-graphics repository |
| 9 | Existing foundations | Explicit ElevenLabs approval gate | DONE | No voice call unless a manual run explicitly approves it |
| 10 | Production reliability | Inspect current main branch, workflows, scripts, test coverage and paid-provider paths | DONE (initial audit) | Initial baseline recorded; repeat before each major architecture change |
| 11 | Production isolation | Create a unique per-run workspace and run ID | DONE (PR #17) | Every workflow attempt reads/writes only `out/runs/<run-id>-<attempt>` |
| 12 | Production isolation | Separate permanent engine assets from temporary scenario/media/render files | PARTIAL (PR #17/#18) | Per-run data is isolated and generic art is decoupled; the exam-night scenario remains only as a Remotion preview default fixture |
| 13 | Production isolation | Confirm cleanup and retention boundaries | PARTIAL (PR #25 merged) | Cleanup tests cover profiles, idempotency, absent paths, simulated failures, independent workspaces, permanent assets and symlink rejection; real production-run cleanup after actual success/failure remains to be verified |
| 14 | Production isolation | Add cross-run contamination checks and topic-consistency validation | PARTIAL (PR #17/#18) | Topic/audience/key-point/text guards run before rendering; visual layout/actor overlap checks remain |
| 15 | Scenario quality | Strengthen scenario prompt and validate topic/audience/key-point adherence | DONE (PR #19 and #27; code/CI verified) | Exact topic/audience, related title, aggregate topic relevance, every key point, required per-beat content fields and concise on-screen text are checked; abstract themes do not need a repeated literal keyword in every beat |
| 16 | Generic visual renderer | Remove exam-night-specific artwork from the generic DynamicScenario path | DONE (PR #18) | DynamicScenario uses GenericSceneVisual; exam-night-specific SceneVisual remains only in its demo composition |
| 17 | Generic visual renderer | Build scene-role-independent, data-driven visual compositions | PARTIAL (PR #18) | Initial style-driven compositions exist; advanced layout selection, more varied object choreography and collision-aware placement remain |
| 18 | Visual reference implementation | Translate the supplied Claude motion-graphics references into a reusable visual design system | TODO | Kinetic typography, asymmetric layouts, deliberate negative space, floating objects, UI motion and varied pacing appear in actual renders |
| 19 | Visual reference implementation | Add composition templates and a scene composition selector | TODO | Different scenes can choose distinct layouts; no repetitive single template |
| 20 | Visual reference implementation | Add object choreography, transitions, depth/parallax and controlled camera/object motion | TODO | Motion is motivated by narration and remains readable |
| 21 | Visual reference implementation | Keep all scenes character-free by default | DONE — scope decision | Motion graphics communicate through typography, shapes, diagrams, charts, UI, icons and designed objects; no character animation subsystem |
| 22 | Visual reference implementation | Evaluate 2.5D depth/parallax for graphic layers only | TODO | Any depth effect serves graphic composition; no character/world/story-animation engine is introduced |
| 23 | Persian typography | Audit open-font licenses and select embeddable Persian fonts | DONE (PR #20) | Vazirmatn Variable selected under SIL OFL 1.1; provenance/license documented; commercial fonts excluded absent proof |
| 24 | Persian typography | Create a centralized font and typography configuration | PARTIAL (PR #20) | Shared tokens and central font config are in place; remaining legacy components still need migration |
| 25 | Persian typography | Implement Persian RTL shaping, hierarchy, weights, line breaks, spacing, alignment and safe margins | PARTIAL (PR #20) | Bundled font, RTL hierarchy, line wrapping and animated title lines added; full composition review and other text layers remain |
| 26 | Persian typography | Add kinetic type animation presets tied to narration phrases | TODO | Words/phrases animate intentionally without clipping or unreadable speed |
| 27 | Audio production | Audit every workflow and script that can call ElevenLabs or another paid provider | DONE (PR #14 and #16) | Both active ElevenLabs workflows require explicit approval (default false); legacy Edge TTS workflow is disabled |
| 28 | Audio production | Compare zero-cost/open-source Persian TTS options and test Iranian Persian pronunciation | TODO | Real listening review; no unsupported claims about naturalness |
| 29 | Audio production | Add an audio provider interface with local/free option first and explicit paid-provider gate | TODO | Silent mode remains available; paid calls cannot run implicitly |
| 30 | Audio production | Generate narration assets, validate duration/format and mux audio with rendered video | TODO | Final MP4 has audible narration when enabled; silent output remains selectable |
| 31 | Audio production | Add sound effects/ambience layers and narration ducking/mix controls | TODO | Sound design is synchronized, balanced and never masks speech |
| 32 | Audio synchronization | Add real waveform/word alignment after an approved narration asset exists | TODO | Measured timing drives captions, kinetic type and scene events |
| 33 | Quality assurance | Add scenario linting, scene relevance checks, text overflow checks and asset validation | TODO | Pipeline fails early with actionable diagnostics |
| 34 | Quality assurance | Add automated technical render tests (dimensions, fps, duration, audio stream, file integrity) | PARTIAL | CI verifies expected video properties and audio presence/absence |
| 35 | Quality assurance | Add a visual-review gate with representative contact sheets and human approval | TODO | No release described as visually approved until frames/video are actually inspected |
| 36 | End-to-end test | Rebuild the phone-overuse test using isolated production data after the engines are ready | BLOCKED | No exam-night remnants; topic, narration, visuals and audio all match the brief |
| 37 | Release | Merge only after CI, artifact inspection and documented acceptance checks | TODO | PR review complete; main branch stable; final artifact reviewed |

| 38 | Reliability | Add a committed npm dependency lockfile and use reproducible installs | TODO | CI uses `npm ci`; dependency graph is deterministic |\n\n## Implementation sequence

The connection-first integration order and acceptance gates are documented in [INTEGRATION_MASTER_PLAN.md](./INTEGRATION_MASTER_PLAN.md). This repository is exclusively an educational motion-graphics factory. Story animation, character rigs, acting, cinematic environments and dialogue-led episodes are excluded and will be built later as a completely separate engine/repository.

### Phase A — Baseline and production safety
- Recheck main branch and current CI.
- Audit every workflow/script for paid provider calls.
- Implement per-run workspace isolation, cleanup policy and anti-leak validation.
- Strengthen scenario topic adherence.

### Phase B — Generic visual foundation
- Decouple the generic renderer from the exam-night demo.
- Create scene-driven composition/layout selection.
- Add the visual reference design system: kinetic typography, asymmetric composition, floating objects, UI motion, depth and varied pacing.
- Keep character rigs, acting, story scenes and cinematic animation out of this project.

### Phase C — Persian typography
- Verify font licensing and embedding.
- Centralize fonts and typography tokens.
- Implement RTL layout, hierarchy and kinetic typography.
- Render and visually inspect a typography test sheet.

### Phase D — Audio production
- Test no-cost Persian TTS candidates with real listening review.
- Implement provider abstraction and explicit paid-service gates.
- Generate/mix narration and sound design.
- Add true audio alignment.

### Phase E — End-to-end validation and release
- Run technical and visual QA.
- Rebuild the phone-overuse test from a clean run workspace.
- Inspect the actual MP4 and confirm topic, visual style, Persian typography, narration and sound.
- Merge only after acceptance.

## Current verified gaps (baseline)

- The generic renderer has been decoupled from exam-night artwork in PR #18. The dedicated exam-night demo and its default preview fixture remain intentionally available.
- The generic render workflow currently produces a silent MP4; it has no TTS, audio mux or sound-mix stage.
- Typography still uses a hard-coded Vazirmatn/Tahoma stack in the visual episode; there is no centralized typography engine.
- Story-animation/character-acting code is not part of the active product scope; it is reserved for a separate future engine/repository.
- The supplied Claude motion-graphics references have been analyzed, but their full requested visual system has not yet been implemented. PR #18 is only the generic renderer foundation, not the reference-style upgrade.
- The phone-overuse brief branch is only a brief; it has not yet been rendered as a correct end-to-end video.\n- The 5-second dynamic smoke artifact was visually inspected after PR #18. It confirms the generic component renders, but it is only the first scene of the exam-night preview fixture; it does not validate the full visual style or multi-scene variety. The current preview shows a small actor and semantic motif competing with the lower text area, so composition-aware collision handling remains required.\n- `package-lock.json` is absent; workflows use `npm install`, so dependency resolution is not fully reproducible.\n- GitHub-hosted Actions jobs already run on disposable runners; the previous fixed `out/` paths were the primary workspace-organization weakness, not a persistent cross-run disk. PR #17 now gives every attempt a dedicated directory.\n- The old cinematic render workflow contained an ElevenLabs call without an approval input; PR #16 now gates the entire job, default false. The other active ElevenLabs workflow was already gated by PR #14.\n- Legacy StickStage and cinematic character-animation workflows are being removed from the active project scope; the motion-graphics pipeline must not invoke them.

## Change log

- 2026-11-30: Initial master roadmap created after reviewing main branch workflows, DynamicScenarioEpisode, VisualDirectorEpisode, scenario types, package dependencies and recent merged PR history.
- 2026-11-30: Scope reset requested: this repository is motion-graphics-only. Story animation and character engine are explicitly deferred to a separate future project; their workflows and active Remotion registrations are removed/disabled.\n- 2026-11-30: Initial repository audit completed. Merged PR #16 to gate the second ElevenLabs workflow. Merged PR #17 to isolate each production attempt and add pre-render topic/key-point guards; CI passed typecheck, all existing validators, new validator tests, and both smoke renders.\n- 2026-11-30: Merged PR #18 to remove exam-night-specific art from the generic DynamicScenario path. CI passed typecheck, all validators, new isolation tests, generic-renderer guard and both smoke renders. The 5-second smoke artifact was visually inspected; only the first fixture scene was reviewed. Main includes PR #18 at commit `a1f71797f873121d9d0aa3d41d697f1375646444`.\n- 2026-11-30: PR #19 adds stricter scenario quality requirements for exact audience/topic, related title, coverage of every supplied key point, per-beat topic relevance and concise Persian on-screen text; CI is pending.

- 2026-11-30: PR #19 merged at `24fbce88d1a3c480f03d6384274c73ad69b1cabb`; exact topic/audience, title relation, key-point coverage and on-screen text guards passed CI.
- 2026-11-30: Added a connection-first master integration plan. The generic production workflow now uploads only the final MP4 and a content-free operational receipt, then wipes its isolated temporary workspace even after failures; CI/PR verification is pending.
- 2026-11-30: PR #20 opened for centralized Persian typography. Vazirmatn Variable is bundled under OFL-1.1; shared RTL typography tokens and line-aware animation are implemented. CI is running; no visual acceptance yet.


- 2026-11-30: PR #24 merged at `0ab169687c9d333c9e4ae570f40d9540c3a3699c`; connection-first integration plan and run-context cleanup policy added.
- 2026-11-30: PR #25 merged; cleanup utility hardening and regression coverage now include all profiles, idempotency, missing paths, simulated failure, independent workspaces, permanent asset preservation and symlink rejection. Production-run cleanup evidence remains outstanding.
- 2026-11-30: PR #26 merged at `819f24c2eea265de84f967e63dbd75c658835723`; production title anchoring for broad topics added.
- 2026-11-30: PR #27 merged at `9c1a021845d6a7ee5f9f6b003d47a488a7739877`; abstract-topic validation now checks aggregate topic relevance rather than requiring the literal topic keyword in every beat. Every beat must still include narration, visual concept, subject action and purpose. CI run `46366635546` passed all checks and smoke renders. CodeRabbit reviewed head `5329779fc76a98691cbc288d73f6fc2c6b76303e` with no actionable comments; the earlier finding was resolved.
- 2026-11-30: Automated reviewer configuration was subsequently removed; it is not part of the active project workflow.
