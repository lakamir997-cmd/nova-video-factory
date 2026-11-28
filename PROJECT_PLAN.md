# NOVA Video Factory — Project Plan

## Goal
Build a low-cost pipeline that creates original vertical cinematic 2D stick-figure shorts (initial target 30–45 seconds) and sends each finished video to the NOVA Telegram bot for review.

## Creative direction
- Persian spoken dialogue/narration generated with ElevenLabs.
- Global-friendly visual storytelling, with story topics rotating across science, psychology, history, emotional stories, motivation, philosophy, and surprising facts.
- Every episode must use a story-appropriate location; do not reuse the previous episode's environment as a default.
- Keep the reference video's minimalist stick-figure language, cinematic layered environments, expressive actions, and smooth animation rhythm.
- No floating words, labels, emojis, or speech bubbles around characters. No on-screen text unless the screenplay explicitly requests it.
- Audio consists of ElevenLabs dialogue plus purposeful sound effects and transition/movement sounds only. No background music.

## Technical principles
- Keep this repository separate from the existing nova-bot project.
- Build an independent renderer; do not use StickStage's visual engine or default scenes.
- Prefer reproducible, open-source tools and free tiers where practical.
- Never commit API keys, bot tokens, or other secrets. ElevenLabs key must be stored as GitHub Actions secret ELEVENLABS_API_KEY.
- Voice ID/model must be configurable.
- Treat free API quotas, ElevenLabs credits, and GitHub Actions limits as real constraints; do not assume unlimited generation.
- Build and approve a short prototype before full episodes or daily automation.

## Milestones
1. Lock the visual/audio requirements and episode screenplay contract.
2. Build an independent cinematic animation renderer with per-episode locations and smooth character/camera motion.
3. Integrate ElevenLabs dialogue generation and sound-effects-only mixing.
4. Render a short prototype and inspect the actual video/audio.
5. Add automated quality checks and Telegram delivery.
6. Enable daily scheduling only after the pipeline is reliable and the user's timezone is confirmed.

## Current status
Style requirements are defined. Legacy StickStage render workflows are not the production engine. The independent renderer and ElevenLabs integration still need to be implemented and tested.
