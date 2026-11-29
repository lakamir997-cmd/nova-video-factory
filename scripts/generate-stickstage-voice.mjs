import fs from "node:fs";
import path from "node:path";

const apiKey = process.env.ELEVENLABS_API_KEY;
const defaultVoiceId = process.env.ELEVENLABS_VOICE_ID;
const miloVoiceId = process.env.ELEVENLABS_MILO_VOICE_ID || defaultVoiceId;
// Rachel is a distinct ElevenLabs multilingual voice. Override it with
// ELEVENLABS_JUNE_VOICE_ID whenever a preferred June voice is configured.
const juneVoiceId = process.env.ELEVENLABS_JUNE_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_v3";
if (!apiKey) throw new Error("Missing ELEVENLABS_API_KEY GitHub secret.");
if (!miloVoiceId) throw new Error("Missing ELEVENLABS_VOICE_ID (or ELEVENLABS_MILO_VOICE_ID) GitHub variable.");
if (!juneVoiceId) throw new Error("Missing ELEVENLABS_JUNE_VOICE_ID.");
if (miloVoiceId === juneVoiceId) throw new Error("Milo and June must use different ElevenLabs voice IDs.");

const voiceBySpeaker = { milo: miloVoiceId, june: juneVoiceId };
const skitDir = path.resolve("vendor/stick-stage/public/skits/nova-demo");
const skit = JSON.parse(fs.readFileSync(path.join(skitDir, "skit.json"), "utf8"));
const beats = (skit.scenes ?? []).flatMap(scene => scene.beats ?? []);
const lines = beats.filter(beat => beat.speaker && typeof beat.line === "string" && beat.line.trim());
if (!lines.length) throw new Error("No spoken beats found in compiled NOVA skit.");

const voiceDir = path.join(skitDir, "voice");
fs.mkdirSync(voiceDir, { recursive: true });
const manifest = { schemaVersion: 1, lines: [] };

for (const beat of lines) {
  const voiceId = voiceBySpeaker[beat.speaker];
  if (!voiceId) throw new Error(`No dedicated ElevenLabs voice configured for speaker "${beat.speaker}".`);
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text: beat.line, model_id: modelId, language_code: "fa",
        voice_settings: { stability: 0.48, similarity_boost: 0.78, style: 0.25, use_speaker_boost: true }
      })
    }
  );
  if (!response.ok) throw new Error(`ElevenLabs failed for ${beat.id} (${beat.speaker}): HTTP ${response.status} ${await response.text()}`);
  fs.writeFileSync(path.join(voiceDir, `${beat.id}.mp3`), Buffer.from(await response.arrayBuffer()));
  manifest.lines.push({ id: beat.id, speaker: beat.speaker, text: beat.line, audio: `voice/${beat.id}.mp3` });
  console.log(`Generated ${beat.speaker} voice for ${beat.id}.`);
}
fs.writeFileSync(path.join(skitDir, "voice.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote separate-speaker voice manifest with ${manifest.lines.length} lines.`);
