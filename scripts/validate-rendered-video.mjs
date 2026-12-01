import {access, mkdir, readFile, stat, writeFile} from "node:fs/promises";
import path from "node:path";
import {spawnSync} from "node:child_process";

const [videoPath, expectedDurationRaw, reportPath, audioMode = "silent"] = process.argv.slice(2);
if (!videoPath || !expectedDurationRaw || !reportPath) {
  throw new Error("Usage: node scripts/validate-rendered-video.mjs <video.mp4> <expected-duration-seconds> <report.json> [silent|audio]");
}
const expectedDuration = Number(expectedDurationRaw);
if (!Number.isFinite(expectedDuration) || expectedDuration <= 0) throw new Error("Expected duration must be a positive number.");
if (!["silent", "audio"].includes(audioMode)) throw new Error("Audio mode must be silent or audio.");

const checks = [];
const check = (name, passed, actual, expected) => checks.push({name, passed, actual, expected});
let metadata = null;
let fileBytes = 0;
let probeError = null;

try {
  await access(videoPath);
  fileBytes = (await stat(videoPath)).size;
  check("file_exists", true, true, true);
  check("file_size", fileBytes >= 10_000, fileBytes, ">= 10000 bytes");
  const probe = spawnSync(process.env.FFPROBE_BIN || "ffprobe", [
    "-v", "error", "-show_entries",
    "format=format_name,duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames",
    "-of", "json", videoPath
  ], {encoding: "utf8", maxBuffer: 2 * 1024 * 1024});
  if (probe.error) throw probe.error;
  if (probe.status !== 0) throw new Error(probe.stderr || `ffprobe exited with ${probe.status}`);
  metadata = JSON.parse(probe.stdout);
} catch (error) {
  probeError = error instanceof Error ? error.message : String(error);
  check("media_probe", false, probeError, "ffprobe metadata available");
}

if (metadata) {
  const streams = Array.isArray(metadata.streams) ? metadata.streams : [];
  const video = streams.find(stream => stream.codec_type === "video");
  const audio = streams.filter(stream => stream.codec_type === "audio");
  const duration = Number(metadata.format?.duration);
  const fpsValue = video?.avg_frame_rate || video?.r_frame_rate || "";
  const [fpsNumerator, fpsDenominator] = String(fpsValue).split("/").map(Number);
  const fps = fpsDenominator ? fpsNumerator / fpsDenominator : Number(fpsValue);
  check("media_probe", true, "metadata parsed", "valid ffprobe JSON");
  check("mp4_container", String(metadata.format?.format_name || "").split(",").includes("mp4"), metadata.format?.format_name ?? null, "mp4");
  check("video_stream", Boolean(video), Boolean(video), true);
  check("h264_codec", video?.codec_name === "h264", video?.codec_name ?? null, "h264");
  check("width", video?.width === 1080, video?.width ?? null, 1080);
  check("height", video?.height === 1920, video?.height ?? null, 1920);
  check("frame_rate", Number.isFinite(fps) && Math.abs(fps - 30) < 0.01, fpsValue || null, "30 fps");
  check("duration", Number.isFinite(duration) && Math.abs(duration - expectedDuration) <= 1.5, duration, `${expectedDuration}s ± 1.5s`);
  check("audio_mode", audioMode === "silent" ? audio.length === 0 : audio.length > 0, audio.length ? audio.map(s => s.codec_name) : "no audio stream", audioMode === "silent" ? "no audio stream" : "at least one audio stream");
}

const passed = checks.every(item => item.passed);
const report = {
  schemaVersion: 1,
  status: passed ? "passed" : "failed",
  videoPath: path.basename(videoPath),
  audioMode,
  expectedDurationSeconds: expectedDuration,
  fileBytes,
  probedMetadata: metadata,
  checks,
  ...(probeError ? {error: probeError} : {})
};
await mkdir(path.dirname(path.resolve(reportPath)), {recursive: true});
await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (!passed) process.exitCode = 1;
