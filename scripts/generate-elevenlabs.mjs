import fs from 'node:fs';
import path from 'node:path';

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_v3';
if (!apiKey) throw new Error('Missing ELEVENLABS_API_KEY GitHub secret.');
if (!voiceId) throw new Error('Missing ELEVENLABS_VOICE_ID GitHub variable.');

const text = 'گاهی برای رسیدن به یک دنیای تازه، فقط باید یک قدم از جای همیشگی‌ات دور شوی. اما این سفر، چیزی فراتر از انتظارش بود.';
const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: {'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg'},
  body: JSON.stringify({
    text,
    model_id: modelId,
    language_code: 'fa',
    voice_settings: {stability: 0.48, similarity_boost: 0.78, style: 0.25, use_speaker_boost: true}
  })
});
if (!response.ok) throw new Error(`ElevenLabs error ${response.status}: ${await response.text()}`);
const out = path.resolve('public/audio/dialogue.mp3');
fs.mkdirSync(path.dirname(out), {recursive:true});
fs.writeFileSync(out, Buffer.from(await response.arrayBuffer()));
console.log(`ElevenLabs dialogue saved: ${out}`);
