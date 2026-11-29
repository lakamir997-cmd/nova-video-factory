import fs from 'node:fs';
import path from 'node:path';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';

const run = promisify(execFile);
const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
if (!apiKey || !voiceId) throw new Error('Missing ELEVENLABS_API_KEY secret or ELEVENLABS_VOICE_ID variable.');

const narration = `فردا امتحان داری و هنوز نمی‌دونی از کجا شروع کنی؟ اول نفس عمیق بکش. هنوز می‌تونی هوشمندانه از زمانت استفاده کنی.
قرار نیست همه‌چیز رو بخونی. اول سراغ مباحث مهم و پرتکرار برو. از بارم‌بندی، نمونه سؤال‌ها و تأکید معلم کمک بگیر. بعد مباحث متوسط و در آخر جزئیات کم‌اهمیت.
زمانت رو به بخش‌های کوتاه تقسیم کن. بیست‌وپنج دقیقه مطالعه متمرکز، پنج دقیقه استراحت و بعد مرور فعال. گوشی و اعلان‌ها رو از خودت دور کن.
فقط دوباره‌خوانی نکن. کتاب رو ببند، از خودت سؤال بپرس و بدون نگاه کردن جواب بده. هر جا یادت نماند، همان قسمت را دوباره مرور کن.
و مهم‌تر از همه، تا صبح بیدار نمون. خواب کافی به تمرکز و یادآوری کمک می‌کنه. وسایل امتحان رو آماده کن، یک مرور سبک داشته باش و بخواب.
یادت بمونه: شب امتحان، زمان یاد گرفتن همه‌چیز نیست؛ زمان هوشمندانه انتخاب کردنه. آرامش، اولویت‌بندی، مرور فعال و خواب کافی.`;

const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
  method:'POST',
  headers:{'xi-api-key':apiKey,'Content-Type':'application/json',Accept:'audio/mpeg'},
  body:JSON.stringify({
    text:narration,
    model_id:process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
    language_code:'fa',
    voice_settings:{stability:0.52,similarity_boost:0.78,style:0.22,use_speaker_boost:true}
  })
});
if (!response.ok) throw new Error(`ElevenLabs error ${response.status}: ${await response.text()}`);
const dir=path.resolve('public/audio');
fs.mkdirSync(dir,{recursive:true});
const mp3=path.join(dir,'exam-night-voice.mp3');
const wav=path.join(dir,'exam-night-voice.wav');
fs.writeFileSync(mp3,Buffer.from(await response.arrayBuffer()));
await run('ffmpeg',['-y','-i',mp3,'-ar','44100','-ac','2',wav]);
console.log('Persian narration generated and converted:',wav);
