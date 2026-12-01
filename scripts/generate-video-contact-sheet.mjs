import {access, mkdir, readFile, stat} from "node:fs/promises";
import path from "node:path";
import {spawnSync} from "node:child_process";

const [videoPath, outputPath, frameCountRaw = "6"] = process.argv.slice(2);
if (!videoPath || !outputPath) {
  throw new Error("Usage: node scripts/generate-video-contact-sheet.mjs <video.mp4> <contact-sheet.png> [frame-count]");
}
const frameCount = Number(frameCountRaw);
if (!Number.isInteger(frameCount) || frameCount < 3 || frameCount > 12 || frameCount % 3 !== 0) {
  throw new Error("Frame count must be 3, 6, 9 or 12.");
}
await access(videoPath);

const probe = spawnSync(process.env.FFPROBE_BIN || "ffprobe", [
  "-v", "error", "-show_entries", "format=duration",
  "-of", "default=noprint_wrappers=1:nokey=1", videoPath
], {encoding: "utf8", maxBuffer: 1024 * 1024});
if (probe.error) throw probe.error;
if (probe.status !== 0) throw new Error(probe.stderr || `ffprobe exited with ${probe.status}`);
const duration = Number(probe.stdout.trim());
if (!Number.isFinite(duration) || duration <= 0) throw new Error("ffprobe returned an invalid video duration.");

await mkdir(path.dirname(path.resolve(outputPath)), {recursive: true});
const columns = 3;
const rows = frameCount / columns;
const filter = `fps=${frameCount}/${duration},scale=360:-1:flags=lanczos,tile=${columns}x${rows}:padding=16:margin=16:color=0x101820`;
const render = spawnSync(process.env.FFMPEG_BIN || "ffmpeg", [
  "-y", "-v", "error", "-i", videoPath, "-vf", filter, "-frames:v", "1", outputPath
], {encoding: "utf8", maxBuffer: 2 * 1024 * 1024});
if (render.error) throw render.error;
if (render.status !== 0) throw new Error(render.stderr || `ffmpeg exited with ${render.status}`);

const info = await stat(outputPath);
if (info.size < 100) throw new Error("Contact sheet output is missing or unexpectedly small.");
const signature = (await readFile(outputPath)).subarray(0, 8);
if (!signature.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
  throw new Error("Contact sheet output is not a valid PNG.");
}
console.log(JSON.stringify({
  status: "passed",
  input: path.basename(videoPath),
  output: path.basename(outputPath),
  durationSeconds: duration,
  frameCount,
  grid: `${columns}x${rows}`,
  outputBytes: info.size
}, null, 2));
