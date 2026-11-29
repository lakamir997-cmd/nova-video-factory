import fs from "node:fs";
import path from "node:path";

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_v3";
if (!apiKey) throw new Error("Missing ELEVENLABS_API_KEY GitHub secret.");
if (!voiceId) throw new Error("Missing ELEVENLABS_VOICE_ID GitHub variable.");

const skitDir = path.resolve("vendor/stick-stage/public/skits/nova-demo");
const skit = JSON.parse(fs.readFileSync(path.join(skitDir, "skit.json"), "utf8"));
const beats = (skit.scenes ?? []).flatMap(scene => scene.beats ?? []);
const lines = beats.filter(beat => beat.speaker && typeof beat.line === "string" && beat.line.trim());

if (!lines.length) throw new Error("No spoken beats found in compiled NOVA skit.");

const voiceDir = path.join(skitDir, "voice");
fs.mkdirSync(voiceDir, { recursive: true });
const manifest = { schemaVersion: 1, lines: [] };

for (const beat of lines) {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg"
      },
      body: JSON.stringify({
        text: beat.line,
        model_id: modelId,
        language_code: "fa",
        voice_settings: {
          stability: 0.48,
          similarity_boost: 0.78,
          style: 0.25,
          use_speaker_boost: true
        }
      })
    }
  );
  if (!response.ok) {
    throw new Error(`ElevenLabs failed for beat ${beat.id}: HTTP ${response.status} ${await response.text()}`);
  }

  const audioPath = path.join(voiceDir, `${beat.id}.mp3`);
  fs.writeFileSync(audioPath, Buffer.from(await response.arrayBuffer()));
  manifest.lines.push({
    id: beat.id,
    speaker: beat.speaker,
    text: beat.line,
    audio: `voice/${beat.id}.mp3`
  });
  console.log(`Generated Persian voice for ${beat.id} (${beat.speaker}).`);
}

fs.writeFileSync(path.join(skitDir, "voice.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote StickStage voice manifest with ${manifest.lines.length} spoken lines.`);
