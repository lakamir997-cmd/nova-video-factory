# Narration alignment input

NOVA can use measured audio timestamps instead of estimating phrase timing from script length.

The Remotion DynamicScenario composition accepts an optional `narrationAlignment` object keyed by the exact scenario beat/scene ID. Each value is an array of timestamped word or multi-word chunks. Times are relative to the start of that scene, in seconds.

Example:

```json
{
  "narrationAlignment": {
    "beat-1": [
      {"text": "اولویت", "startSeconds": 0.12, "endSeconds": 0.48},
      {"text": "با فصل", "startSeconds": 0.50, "endSeconds": 0.91},
      {"text": "مهم است.", "startSeconds": 0.94, "endSeconds": 1.42}
    ]
  }
}
```

Multi-word chunks are distributed across their words according to character count. Phrase boundaries are taken from the scenario narration punctuation. Invalid or incomplete timestamps are rejected and the renderer safely falls back to the existing script-based estimate.

The GitHub Actions Create NOVA video workflow exposes an optional `narration_alignment` input containing this JSON object. Leave it empty to use estimated phrase timing. This input does not call ElevenLabs, FreeModel, or any external alignment API.

This is the integration contract for a future audio/forced-alignment stage. It does not itself create audio or infer timestamps from an audio waveform.
