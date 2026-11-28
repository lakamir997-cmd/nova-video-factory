# NOVA Cinematic Motion — Visual Style Bible

This document is based on the 30.18-second reference video supplied by the user. It defines the visual language, not a fixed location or reusable background.

## 1. Core visual identity

Build an original minimalist 2D cinematic stick-figure animation:
- Vertical 9:16 composition, 1080x1920, 30 fps.
- Thin, clean stick-figure bodies, round heads, readable silhouettes, restrained character accents.
- Cinematic layered environments, atmospheric depth, carefully controlled lighting, and expressive composition.
- Characters must perform visible, purposeful actions; the story is told through movement and staging, not characters standing still and talking.
- Preserve the reference's fluid, polished visual rhythm while creating original scenes and locations for every episode.

## 2. Location and environment rotation — mandatory

Every new episode must take place in a distinctly different location. Never reuse the previous episode's environment as the default backdrop.

The script and visual plan must select a setting that belongs to that story. Rotate across varied environments, for example:
- desert, rocky canyon, snowy mountain, forest, coastline, island;
- dense city street, rooftop, subway, old village, marketplace;
- space station, alien planet, laboratory, underwater world;
- historical battlefield, ancient ruins, castle, ship, workshop.

Within a single episode, use multiple locations whenever the story benefits from it. A location change must be visually unmistakable: change the background geometry, props, lighting, palette, camera composition, and environmental details—not merely recolor the same backdrop.

The reference's moonlit mountain scene is one possible visual mood, not a permanent setting. Do not default every episode to mountains, stars, or night.

## 3. Motion language and cinematic flow

- Animation must feel continuous, smooth, intentional, and cinematic.
- Every shot communicates a clear action or story beat.
- Use anticipation, action, follow-through, weight, momentum, and settling for character movement.
- Characters walk, run, turn, reach, lift, fall, react, interact with props, and change posture naturally as required by the screenplay.
- Use layered parallax, gentle camera pans/pushes, tracking shots, purposeful cuts, and varied shot sizes.
- Avoid static characters, stiff pose swaps, abrupt unmotivated movement, repetitive idle loops, and slideshow-like scenes.
- Transitions should preserve spatial and narrative continuity when appropriate; use deliberate cuts when the story changes location or time.
- Props must participate in the action and obey believable screen-space movement.

## 4. Character system

- Create original, consistent characters with stable proportions, head shape, limb thickness, and identifying accents.
- Keep the simple stick-figure design language, but prioritize readable poses and fluid motion.
- Maintain character continuity across shots within an episode.
- New episodes may introduce new characters when the screenplay requires them.

## 5. Text and dialogue rules

- Spoken dialogue and narration are generated through ElevenLabs.
- Do not display floating words, labels, emojis, speech bubbles, captions, or sound-effect words above or around characters by default.
- Do not add decorative headings, title cards, or explanatory text to the picture by default.
- On-screen text is allowed only when the screenplay explicitly requests that exact text as part of the scene (for example, a readable sign, phone screen, document, or intentional title).
- Never invent on-screen words that are not specified by the screenplay.
- If subtitles are explicitly requested by a screenplay, place them in a consistent safe lower-caption area, not above characters, and render Persian RTL correctly.

## 6. Audio direction — ElevenLabs dialogue + effects only

- Use ElevenLabs for all spoken dialogue and narration. The selected voice ID and model must be configurable; never hard-code an API key.
- Store the API key as a GitHub Actions secret named ELEVENLABS_API_KEY.
- Generate speech from the final approved screenplay, preserving speaker assignments, pauses, and line order.
- Use only purposeful sound effects and transition/movement sounds (footsteps, wind, impacts, object handling, whooshes, scene transitions, ambience when needed).
- Do not add background music or a music bed.
- Sound effects must support visible actions and transitions, remain controlled in volume, and never obscure dialogue.
- If ElevenLabs generation fails, stop the render and report the failure; do not silently substitute a different voice provider.
- Listen-check actual generated audio for pronunciation, timing, clipping, and balance before accepting a prototype.

## 7. Episode planning contract

Before rendering, every episode needs a screenplay/shot plan that specifies:
1. story premise and scene order;
2. location for every scene and how it differs from the previous episode;
3. character actions and emotional beats;
4. camera framing and movement;
5. dialogue lines, speaker/voice assignment, and approximate timing;
6. sound effects and transition sounds;
7. any on-screen text, explicitly quoted—or the statement "NO ON-SCREEN TEXT".

The renderer must follow this plan. It must not invent floating text or reuse a default location.

## 8. Technical acceptance criteria

A prototype is accepted only if:
1. It is 1080x1920, 30 fps, 9:16.
2. Its location is distinct and story-appropriate, not a recycled default backdrop.
3. Character movement is smooth, expressive, and physically readable.
4. Camera movement and shot changes create a coherent cinematic rhythm.
5. Dialogue is generated by ElevenLabs and matches the screenplay.
6. Only purposeful sound effects/transition sounds are used; there is no background music.
7. No on-screen text appears unless explicitly requested by the screenplay.
8. There are no stiff pose swaps, static talking-head scenes, or slideshow-like sequences.
9. Actual rendered video and audio are reviewed before the system is considered ready.

## 9. Explicitly rejected

- StickStage default office sitcom look and mint-green office background.
- Reusing one environment for every episode.
- Automatically placing labels, emojis, words, or speech bubbles above characters.
- Unrequested captions, headings, title cards, or decorative text.
- Background music.
- Robotic or substituted narration outside ElevenLabs.
- Static characters, jerky movement, and slideshow-like scene changes.
- Rendering full episodes before a short visual-and-audio prototype is approved.
