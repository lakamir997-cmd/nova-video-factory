import {access, mkdir, stat, writeFile} from "node:fs/promises";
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
let decodeError = null;

try {
  await access(videoPath);
  fileBytes = (await stat(videoPath)).size;
  check("file_exists", true, true, true);
  check("file_size", fileBytes >= 10_000, fileBytes, ">= 10000 bytes");
  const probe = spawnSync(process.env.FFPROBE_BIN || "ffprobe", [
    "-v", "error", "-show_entries",
    "format=format_name,duration,size:format_tags=major_brand,compatible_brands:stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames",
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
  const tags = metadata.format?.tags || {};
  const majorBrand = typeof tags.major_brand === "string" ? tags.major_brand.trim() : "";
  const compatibleBrands = typeof tags.compatible_brands === "string"
    ? tags.compatible_brands.match(/.{4}/g) || []
    : [];
  const allowedMp4Brands = new Set(["isom", "iso2", "iso3", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V", "M4VH", "MSNV", "dash"]);
  const hasMp4Brand = allowedMp4Brands.has(majorBrand) || compatibleBrands.some(brand => allowedMp4Brands.has(brand.trim()));
  check("media_probe", true, "metadata parsed", "valid ffprobe JSON");
  check("mp4_container", hasMp4Brand, {majorBrand: tags.major_brand ?? null, compatibleBrands: tags.compatible_brands ?? null}, "recognized ISO BMFF/MP4 brand; QuickTime brand rejected");
  check("video_stream", Boolean(video), Boolean(video), true);
  check("h264_codec", video?.codec_name === "h264", video?.codec_name ?? null, "h264");
  check("width", video?.width === 1080, video?.width ?? null, 1080);
  check("height", video?.height === 1920, video?.height ?? null, 1920);
  check("frame_rate", Number.isFinite(fps) && Math.abs(fps - 30) < 0.01, fpsValue || null, "30 fps");
  check("duration", Number.isFinite(duration) && Math.abs(duration - expectedDuration) <= 1.5, duration, `${expectedDuration}s ± 1.5s`);
  if (audio.length === 0) {
    check("audio_mode", audioMode === "silent", "no audio stream", audioMode === "silent" ? "no audio stream or an encoded silent track" : "an audible audio stream");
  } else {
    const audioProbe = spawnSync(process.env.FFMPEG_BIN || "ffmpeg", [
      "-hide_banner", "-i", videoPath, "-map", "0:a:0", "-af", "volumedetect", "-f", "null", "-"
    ], {encoding: "utf8", maxBuffer: 2 * 1024 * 1024});
    const audioProbeOutput = `${audioProbe.stderr || ""}\n${audioProbe.stdout || ""}`;
    const maxVolumeMatch = audioProbeOutput.match(/max_volume:\\s*(-?(?:\\d+(?:\\.\\d+)?|inf))\\s*dB/i);
    const maxVolumeDb = maxVolumeMatch ? Number(maxVolumeMatch[1]) : null;
    const audioLevelMeasured = !audioProbe.error && audioProbe.status === 0 &&
      (Number.isFinite(maxVolumeDb) || maxVolumeDb === Number.NEGATIVE_INFINITY);
    const silentTrack = audioLevelMeasured && maxVolumeDb <= -60;
    const audibleTrack = audioLevelMeasured && maxVolumeDb > -60;
    check("audio_mode", audioMode === "silent" ? silentTrack : audibleTrack,
      {streams: audio.map(stream => stream.codec_name), maxVolumeDb: audioLevelMeasured ? maxVolumeDb : null},
      audioMode === "silent" ? "no audio stream or encoded audio at/below -60 dBFS" : "audio stream with peak above -60 dBFS");
    check("audio_level", audioLevelMeasured,
      audioLevelMeasured ? {maxVolumeDb} : audioProbe.error?.message || audioProbeOutput || `ffmpeg exited with ${audioProbe.status}`,
      "audio peak level measurable by FFmpeg volumedetect");
  }

  if (video) {
    const decode = spawnSync(process.env.FFMPEG_BIN || "ffmpeg", [
      "-v", "error", "-xerror", "-i", videoPath, "-map", "0:v:0", "-f", "null", "-"
    ], {encoding: "utf8", maxBuffer: 2 * 1024 * 1024});
    const decodePassed = !decode.error && decode.status === 0;
    decodeError = decode.error?.message || (decodePassed ? null : decode.stderr || `ffmpeg exited with ${decode.status}`);
    check("full_video_decode", decodePassed, decodePassed ? "all video frames decoded" : decodeError, "complete video stream decodes without errors");
  } else {
    check("full_video_decode", false, "no video stream available for decode", "complete video stream decodes without errors");
  }
}

const passed = checks.length > 0 && checks.every(item => item.passed);
const report = {
  schemaVersion: 1,
  status: passed ? "passed" : "failed",
  videoPath: path.basename(videoPath),
  audioMode,
  expectedDurationSeconds: expectedDuration,
  fileBytes,
  probedMetadata: metadata,
  checks,
  ...(probeError ? {error: probeError} : {}),
  ...(decodeError ? {decodeError} : {})
};
await mkdir(path.dirname(path.resolve(reportPath)), {recursive: true});
await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (!passed) process.exitCode = 1;
