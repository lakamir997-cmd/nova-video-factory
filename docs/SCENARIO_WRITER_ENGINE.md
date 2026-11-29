# NOVA Scenario Writer — Phase 1

This is the first working scenario-planning foundation. It is a deterministic, rules-based planner, not yet an LLM-powered writer.

## Input
Call `planScenario(brief)` with:
- `topic` (required)
- `audience`, `objective`, `format`, `durationSeconds`
- `keyPoints` and `sourceFacts` supplied by the editor
- optional tone and call to action

## Output
A `ScenarioDocument` containing:
- a six-beat narrative arc: hook, problem, insight, demonstration, takeaway, CTA
- exact start times and durations
- narration draft for each beat
- visual concept, subject action, camera direction and transition
- a coherent multi-style suggestion per beat
- Persian-Iranian voice direction and editorial/factual guardrails

## Validation
Call `validateScenario(document)` before passing a scenario to a renderer. For creative production, use `generateScenarioWithLLM(brief, config)`; it parses the model JSON and rejects scenarios that fail validation. It checks timing continuity, required narration and visual directions, style diversity, and Persian voice direction.

## Important limitations
- `planScenario` is a deterministic fallback. `generateScenarioWithLLM` is the creative writing path and requires an OpenAI-compatible API key, base URL (optional) and model ID supplied by the caller.
- Generic narration is a scaffold. Editors must supply accurate key points and sources; the engine explicitly flags unsupported claims for review.
- Visual directions are structured creative instructions only. The Remotion renderer does not consume this document yet.
- Voice direction describes the required accent and delivery; it does not change the configured ElevenLabs voice. A sample must be listened to and approved before a full render.

## Next phases
1. Add a research/fact-grounding stage with source references.
2. Add an LLM writer adapter behind the same input/output contract.
3. Add editorial scoring and revision loops (hook strength, specificity, pacing, repetition, factual support).
4. Connect approved beats to the visual director and Remotion renderer.
