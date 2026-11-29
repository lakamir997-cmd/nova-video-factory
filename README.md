# NOVA Video Factory

A mobile-friendly, low-cost pipeline for producing vertical animated shorts with Persian ElevenLabs dialogue, expressive character acting, scene direction and purposeful sound effects.

## Repository tracks

The repository currently contains two deliberately separate tracks:

- **`main` — stable prototype:** an independent Remotion + React renderer. It remains a fallback and has not yet been replaced by the StickStage experiment.
- **`migration/stickstage-foundation` — integration track:** a structured Persian screenplay, a NOVA-to-StickStage compiler and a CI workflow that checks out the pinned StickStage source revision `0adcd765c9ac6eb048b7ff60072a0f1284f93f7a`, generates voice, validates, typechecks, tests and renders a demo.

The migration workflow proves that the screenplay can be compiled and rendered by that pinned upstream engine. It does **not** mean the upstream engine has been copied into NOVA's own source tree or that the rendered style has passed visual approval. The default `main` branch and `backup/pre-stickstage-migration` are kept separate while the migration is evaluated.

## Creative and technical constraints

- Vertical 1080×1920 output at 30 fps.
- Persian spoken dialogue generated with ElevenLabs.
- Preserve character identity and use story-motivated acting, props, camera shots and scene transitions.
- No automatic captions, labels, speech bubbles or background music.
- Sound effects and ambience are permitted, but only cues that the active adapter supports are rendered. The current StickStage adapter reports requested ambience beds and descriptive camera moves as warnings because those tracks are not yet compiled.
- Deterministic frame-based animation and repeatable renders.
- Keep API keys and bot tokens out of source files.

## Separate character voices

The voice generator routes each dialogue line by its `speaker`: Milo uses `ELEVENLABS_MILO_VOICE_ID` (or the existing `ELEVENLABS_VOICE_ID` fallback), while June uses `ELEVENLABS_JUNE_VOICE_ID` or a distinct multilingual preset voice. The generator refuses identical voice IDs, preventing both characters from silently sharing one voice. You can override June's preset by adding the `ELEVENLABS_JUNE_VOICE_ID` repository variable.

## Configure ElevenLabs

In GitHub, open **Settings → Secrets and variables → Actions** and configure:

- Repository secret: `ELEVENLABS_API_KEY`
- Repository variable: `ELEVENLABS_VOICE_ID`
- Optional repository variable: `ELEVENLABS_MODEL_ID` (the StickStage migration currently pins `eleven_v3` in its workflow).

Never put the API key in a source file or commit it. Voice generation consumes account credits.

## Run the StickStage migration from a phone

1. Open the repository's **Actions** tab.
2. Select **Verify StickStage foundation**.
3. Choose **Run workflow** on branch `migration/stickstage-foundation` (or push a relevant change to that branch).
4. Wait for validation, voice generation, upstream checks and rendering to finish.
5. Download the `nova-demo-<run number>` artifact from the completed run.

The workflow also runs NOVA's own TypeScript check, episode validation and Remotion composition preflight before it checks out StickStage.

## Run the independent prototype

The `Render NOVA cinematic episode` workflow renders the independent `NovaEpisode` prototype. It is separate from the StickStage migration workflow and should not be confused with the screenplay-driven StickStage output.

## Local development

```bash
npm install
npm run typecheck
npm run validate:episodes
npm run validate:nova
```

This project is still under active development. A green CI run proves technical checks and successful rendering; it does not by itself prove that the animation is visually strong enough. Each new render must be inspected before the migration can replace the fallback.
