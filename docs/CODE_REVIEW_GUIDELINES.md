# NOVA Video Factory — Code Review Guidelines

These rules are mandatory review context for every change.

## Product and visual direction
- The production goal is educational motion graphics first. Characters are optional supporting elements, not the default visual center.
- Preserve the supplied visual direction: clear hierarchy, readable kinetic typography, deliberate composition, purposeful motion, varied layouts and coherent transitions.
- Do not accept a slideshow of static cards as polished motion graphics.
- Persian text must remain RTL-correct, legible, correctly shaped, and inside safe margins.
- Do not add captions, labels, speech bubbles, decorative text, or background music unless the approved brief explicitly requests them.

## Pipeline integrity
- Review changes against the full pipeline documented in INTEGRATION_MASTER_PLAN.md.
- Verify that each stage consumes the intended output contract from the previous stage and produces the contract expected downstream.
- A helper, interface, mock, fixture, preview composition, or documentation entry is not proof of production integration.
- Preserve deterministic rendering and unique per-run workspaces.
- A run must never read another run's prompt, brief, scenario, narration, assets, or intermediate media.
- Cleanup must be safe, idempotent, constrained to allowlisted run paths, and execute on success and failure without deleting permanent assets or final deliverables.
- Check concurrency, retries, cancellation, partial failures, and artifact upload ordering.

## Scenario and visual quality
- Validate topic relevance, audience fit, required key-point coverage, beat completeness, timing, text length and asset references.
- Do not require every beat to repeat literal topic keywords when a concrete visual or narrative example expresses an abstract topic.
- Scene visuals, movement, typography, camera and sound cues must support the actual beat and narration rather than generic filler.
- Check continuity between consecutive scenes while preserving deliberate location/time cuts.
- Never claim visual quality from TypeScript checks, unit tests, or a few still frames alone. Full rendered video review is a separate acceptance step.

## Audio and paid services
- Silent output remains a valid default mode.
- Any paid voice/API provider call must remain behind explicit approval for that specific run.
- Never introduce implicit ElevenLabs calls, hidden retries that spend credits, or provider fallbacks that bypass approval.
- Never log, commit, expose, or place API keys/tokens in artifacts.
- Check narration duration, SFX synchronization, gain, clipping, audio stream presence/absence and muxing behavior.

## Security and reliability
- Validate untrusted workflow inputs and generated JSON before use.
- Use least-privilege GitHub Actions permissions and pin or constrain third-party actions where practical.
- Never execute generated shell/code or interpolate untrusted input into shell commands.
- Fail clearly and early; do not silently substitute assets, voices, or topics after errors.
- Keep secrets in GitHub Actions secrets and never print secret values.
- Avoid unnecessary model/API calls because provider quotas and costs are constrained.

## Evidence and completion labels
For every claimed behavior, distinguish:
1. implemented in code;
2. covered by automated tests;
3. passed in CI;
4. exercised in a real production workflow;
5. inspected in the actual MP4/audio.

Only claim the levels supported by evidence. A successful CI run does not prove a production render or visual/audio acceptance.
Never recommend merging with failing or pending required checks. Do not auto-merge or auto-approve pull requests.
