# NOVA Video Factory — Project Plan

## Goal
Build a low-cost, automated pipeline that creates original vertical short videos (30–45 seconds) and sends each finished video to the NOVA Telegram bot for review.

## Content direction
- Global audience; English is the initial narration/text language.
- Rotate topics across science, psychology, history, emotional stories, motivation, philosophy, and surprising facts.
- Mix narrated videos with music-and-sound-effect-only videos.
- Prioritize clear visual storytelling that can work across languages.

## Initial technical principles
- Keep this repository separate from the existing `nova-bot` project.
- Prefer open-source tools and free tiers.
- Never commit API keys, bot tokens, or other secrets.
- Build and test one sample video before enabling a daily schedule.
- Treat free API quotas and GitHub Actions limits as real constraints; do not assume unlimited generation.

## Milestones
1. Verify repository workflow and document the architecture.
2. Research and validate animation/video-generation tools and their licenses.
3. Build a first reproducible 30–45 second sample.
4. Add optional narration, music, and sound effects.
5. Add automated quality checks.
6. Deliver the finished sample to NOVA on Telegram.
7. Enable a daily scheduled run after the pipeline is reliable.

## Current status
Planning and tool validation. No automated publishing schedule is enabled yet.
