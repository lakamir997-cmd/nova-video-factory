# Tool Research — 2026-11-28

## Decision summary

Use **StickStage** as the first engine to evaluate in a controlled prototype. Do not treat it as the final production architecture until its Linux/GitHub Actions build and output quality are tested.

Upstream: https://github.com/tamtree-ai/stick-stage
Upstream license: MIT (verify bundled asset/model licenses separately before reuse).

### Why StickStage is the leading prototype candidate
- Designed for vertical 9:16 short-form output.
- Includes stick figures, toon characters, and shape-cast visuals for narrated stories.
- Supports captions, scene timing, camera cuts, sound effects, and offline rendering.
- Uses a JSON-driven format for skits, characters, sets, props, and poses.
- Includes a local Kokoro TTS path; no paid API key is required for the demo path.
- Documents Node 22+ and pnpm requirements and provides a demo render command.

### Important limitations to test
- Its default topic-to-video workflow is oriented toward short comedy/skits; our project needs a broader rotation: science, psychology, history, emotional stories, motivation, philosophy, and facts.
- The README's quickstart is for a local computer. We must verify it works on a GitHub-hosted Linux runner.
- Local Kokoro voices may sound flatter than cloud TTS.
- Remotion's free license is stated by the upstream project as applying to individuals and companies of up to 3 people; confirm current license terms before any commercial use.
- The project is actively evolving; pin a specific upstream commit or release once selected.

## Other candidates reviewed

### lubomier/explainer-video-skill
https://github.com/lubomier/explainer-video-skill
- MIT licensed.
- Remotion-based explainer workflow with SVG/image scenes, voice, music, SFX, subtitles, audio checks, and free edge-tts adapter.
- More educational/explainer-oriented than StickStage.
- It is a Claude Code skill rather than a standalone scheduled pipeline, so we would adapt its workflow and starter rather than assume it runs unchanged in Actions.

### nispa/stickman-video
https://github.com/nispa/stickman-video
- MIT licensed.
- Strong stick-figure action language: keyframes, run/walk cycles, camera shake, props, synthesized sound effects, and 9:16 output.
- Requires Claude Code in its documented installation path and Node/Python dependencies; we would need to extract/adapt the reusable renderer workflow for GitHub Actions.

### deenukhan/stick-figure-shorts
https://github.com/deenukhan/stick-figure-shorts
- A Remotion-based stick-figure story-short skill.
- Its documented workflow uses ElevenLabs, so it is not a zero-cost default without adapting the voice pipeline.

## Prototype acceptance criteria

Before enabling daily automation, produce one 30–45 second English vertical sample and verify:
1. 9:16 MP4 output, readable captions, and correct duration.
2. Consistent character appearance across scenes.
3. At least 5 distinct visual actions/scenes (not a slideshow).
4. Audio is intelligible and not clipped; also test a no-voice version.
5. Build and render succeed on GitHub Actions Linux.
6. No paid API key is required for the baseline prototype.
7. All included assets, fonts, sound effects, and model weights have acceptable licenses.

## Next implementation step

Inspect the upstream StickStage package scripts, workflow assumptions, and license files; then create a minimal reproducible Linux Actions job that renders its bundled demo before adapting it to our topic rotation.
