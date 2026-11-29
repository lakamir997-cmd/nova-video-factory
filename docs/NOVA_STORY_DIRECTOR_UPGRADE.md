# NOVA Story Director Upgrade

Status: implementation contract for the StickStage-based migration.
Target branch: migration/stickstage-foundation.
The existing main branch and backup branch remain untouched.

## Objective

Upgrade the story-writing system and, more importantly, make the screenplay the single source of truth for:
- scene order and continuity;
- character intentions, blocking, gestures, expressions and prop interaction;
- dialogue, speaker identity, delivery and exact audio timing;
- camera coverage and scene transitions;
- sound effects and environmental ambience.

A rendered scene must not merely contain dialogue and unrelated movement. Every visible action and sound must have a traceable story purpose.

## 1. Two-stage creative pipeline

### Stage A — Story writer

The writer produces a structured screenplay, not just dialogue lines. Each scene must include:
- narrative purpose and the change it causes in the story;
- location, time, atmosphere and continuity from the previous scene;
- characters present and each character's objective;
- beat-by-beat setup, action, reaction, escalation and payoff;
- dialogue with speaker, exact spoken text, delivery and emotional intention;
- explicit silent beats and pauses;
- required props and how they enter, are handled and leave;
- soundscape intent: ambience, action effects and transition effects;
- explicit camera intent and any permitted on-screen text.

The writer must avoid filler scenes, repeated beats, unexplained location changes, characters speaking without acting, and actions that do not advance the story.

### Stage B — Director / compiler

The director converts each screenplay beat into deterministic, frame-addressed tracks:
- actor placement, facing, pose, gaze, expression and movement;
- prop state and hand attachment;
- camera framing, focus, movement and cut/transition;
- dialogue clip start/end and word timings;
- sound effects and ambience cues;
- scene-level continuity and spatial direction.

The renderer must not invent story actions or dialogue. If a required action, asset, voice, or sound is missing, report a diagnostic instead of silently substituting.

## 2. Beat contract: one causal unit

Every beat must have a stable ID and these conceptual fields:

- `intent`: why this beat exists in the story;
- `cause`: what preceding event triggers it;
- `result`: what changes by the end;
- `focus`: the character, prop or event the audience should watch;
- `performance`: action, expression, gaze, pose and delivery;
- `dialogue`: optional speaker, exact text and voice direction;
- `timing`: pause-before, speech duration, hold-after and anchor points;
- `camera`: framing and movement chosen for this beat;
- `audio`: dialogue asset, SFX and ambience cues;
- `continuity`: actor/prop state that must persist into the next beat.

Use the StickStage action vocabulary and compiler wherever it fits (pose, expression, look, turn, walkTo, hold, putAway, drop, sit, stand, gag, etc.). Extend it only when a story-critical action cannot be expressed cleanly.

## 3. Dialogue-to-performance synchronization

ElevenLabs is the only dialogue/narration provider for NOVA.

Required sequence:
1. Finalize the screenplay text and speaker assignments.
2. Generate one speech asset per beat (or a deliberately grouped clip with preserved beat IDs).
3. Measure actual audio duration and word timings; never rely on guessed durations for final output.
4. Align mouth/viseme cues to the actual audio.
5. Place expressions and gestures at meaningful word/phrase anchors, not arbitrary scene timestamps.
6. Give reactions a small lead/lag around the spoken trigger where appropriate.
7. Recalculate scene duration and downstream camera/action tracks from measured speech.
8. Fail the episode if a required voice asset is missing or does not match its beat ID.

A character must not start talking before their audio, continue moving their mouth after it, or react before the line/action that causes the reaction.

## 4. Sound design tied to visible causes

Every non-ambience SFX cue must reference a beat and preferably an action/event:
- footsteps follow actual walk/run contact rhythm;
- object sounds coincide with pickup, placement, impact or use;
- whooshes coincide with a visible camera whip or fast movement;
- impacts coincide with contact;
- reaction accents occur only when the story calls for them.

Ambience is scene-scoped and crossfades or cuts intentionally at location changes. Do not add generic effects merely to fill silence. Background music remains disabled by default.

Mix rules:
- dialogue is always intelligible;
- duck competing ambience/SFX under speech;
- avoid clipping and abrupt tails;
- keep silence when silence is dramatically useful.

## 5. Scene continuity

Each scene transition must declare one of:
- continuous action / match cut;
- motivated location change;
- time jump;
- memory/flashback;
- deliberate montage.

For continuous action, preserve actor screen direction, prop ownership/state, movement trajectory and emotional state. For a location/time change, establish the new environment clearly and use a motivated transition. A transition must not hide a continuity error.

Each episode should use a distinct, story-appropriate location. Multiple scenes may share a location only when the story intentionally stays there.

## 6. Camera direction

Camera choices must follow the beat's dramatic focus:
- wide/establishing when geography or a new location matters;
- medium/two-shot for interaction and spatial relationships;
- close-up for a meaningful emotional change or reaction;
- tracking/pan/push-in only when motivated by character movement or story emphasis.

Do not cut merely because a dialogue line starts. Prefer coverage changes at action, reaction, reveal and punchline anchors. Keep camera movement smooth and avoid unnecessary cuts.

## 7. Automated quality gates

Before render, validate:
- every beat has a narrative intent and causal relation;
- every scene changes, advances or deliberately holds the story;
- every dialogue line has a valid speaker and generated ElevenLabs asset;
- all speech durations and word timings are measured or explicitly marked provisional;
- every major action is connected to a beat and has valid actor/prop references;
- no prop is used before entering the scene or after being put away;
- every SFX has a valid cue and does not fire before its cause;
- camera focus references an actor/event that exists in that scene;
- transitions preserve required continuity;
- no unrequested text or background music is introduced.

Produce a readable diagnostics report that points to scene ID, beat ID and field path.

## 8. Acceptance test

Do not judge success by TypeScript or CI success alone. Render a short, representative scene and inspect it visually and acoustically.

Accept only when:
- the actions visibly communicate the screenplay without relying on narration to explain everything;
- dialogue, mouth movement, facial expression and gestures feel like one performance;
- props are actually handled and affect the scene;
- SFX correspond to visible causes;
- the scene transitions feel motivated;
- there are no unrelated gestures, arbitrary camera cuts or unexplained pauses.

## 9. Migration rule

This contract is implemented on the StickStage migration branch. Preserve the old NOVA reference video as a visual benchmark. Do not delete the existing NOVA implementation until the StickStage baseline and a NOVA-specific prototype both render successfully.
