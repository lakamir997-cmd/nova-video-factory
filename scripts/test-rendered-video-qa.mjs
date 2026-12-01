import assert from "node:assert/strict";
import {mkdtemp, mkdir, readFile, rm, writeFile, chmod} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const root = await mkdtemp(path.join(os.tmpdir(), "nova-media-qa-"));
const script = fileURLToPath(new URL("./validate-rendered-video.mjs", import.meta.url));
const videoPath = path.join(root, "sample.mp4");
const ffprobePath = path.join(root, "ffprobe");
const ffmpegPath = path.join(root, "ffmpeg");
await mkdir(root, {recursive: true});
await writeFile(videoPath, Buffer.alloc(20_000));
const metadata = (overrides = {}) => ({
  format: {format_name: "mov,mp4,m4a,3gp,3g2,mj2", duration: "45.000", size: "20000", tags: {major_brand: "isom", compatible_brands: "isomiso2avc1mp41"}},
  streams: [
    {codec_type: "video", codec_name: "h264", width: 1080, height: 1920, r_frame_rate: "30/1", avg_frame_rate: "30/1", nb_frames: "1350"},
    ...(overrides.audio ? [{codec_type: "audio", codec_name: "aac"}] : [])
  ],
  ...overrides
});
let decodeShouldFail = false;
const run = async (fixture, expectedStatus = 0, mode = "silent", audioMaxVolumeDb = "-91.0") => {
  await writeFile(ffprobePath, `#!/bin/sh\nprintf '%s' '${JSON.stringify(fixture)}'\n`);
  await chmod(ffprobePath, 0o755);
  const ffmpegStub = `#!/bin/sh
for arg in "$@"; do
  if [ "$arg" = "-af" ]; then
    echo "[Parsed_volumedetect_0] max_volume: ${FFMPEG_AUDIO_MAX_VOLUME:--91.0} dB" >&2
    exit 0
  fi
done
${decodeShouldFail ? "echo 'corrupt frame' >&2; exit 1" : "exit 0"}
`;
  await writeFile(ffmpegPath, ffmpegStub);
  await chmod(ffmpegPath, 0o755);
  const reportPath = path.join(root, "report.json");
  const result = spawnSync(process.execPath, [script, videoPath, "45", reportPath, mode], {
    encoding: "utf8", env: {...process.env, FFPROBE_BIN: ffprobePath, FFMPEG_BIN: ffmpegPath, FFMPEG_AUDIO_MAX_VOLUME: audioMaxVolumeDb}
  });
  assert.equal(result.status, expectedStatus, result.stderr || result.stdout);
  return JSON.parse(await readFile(reportPath, "utf8"));
};

try {
  const good = await run(metadata());
  assert.equal(good.status, "passed");
  assert.ok(good.checks.every(item => item.passed));

  const quickTime = await run(metadata({format: {format_name: "mov,mp4,m4a,3gp,3g2,mj2", duration: "45", tags: {major_brand: "qt  ", compatible_brands: "qt  "}}}), 1);
  assert.equal(quickTime.status, "failed");
  assert.ok(quickTime.checks.some(item => item.name === "mp4_container" && !item.passed));

  const missingBrand = await run(metadata({format: {format_name: "mov,mp4,m4a,3gp,3g2,mj2", duration: "45", tags: {}}}), 1);
  assert.ok(missingBrand.checks.some(item => item.name === "mp4_container" && !item.passed));

  const wrongDimensions = await run(metadata({streams: [{codec_type: "video", codec_name: "h264", width: 720, height: 1280, avg_frame_rate: "30/1"}]}), 1);
  assert.equal(wrongDimensions.status, "failed");
  assert.ok(wrongDimensions.checks.some(item => item.name === "width" && !item.passed));

  const encodedSilentTrack = await run(metadata({audio: true}), 0, "silent", "-91.0");
  assert.equal(encodedSilentTrack.status, "passed");
  assert.ok(encodedSilentTrack.checks.some(item => item.name === "audio_mode" && item.passed));

  const audibleTrackRejectedInSilentMode = await run(metadata({audio: true}), 1, "silent", "-12.0");
  assert.ok(audibleTrackRejectedInSilentMode.checks.some(item => item.name === "audio_mode" && !item.passed));

  const audioAccepted = await run(metadata({audio: true}), 0, "audio", "-12.0");
  assert.equal(audioAccepted.status, "passed");

  const silentTrackRejectedInAudioMode = await run(metadata({audio: true}), 1, "audio", "-91.0");
  assert.ok(silentTrackRejectedInAudioMode.checks.some(item => item.name === "audio_mode" && !item.passed));

  decodeShouldFail = true;
  const corruptDecode = await run(metadata(), 1);
  assert.ok(corruptDecode.checks.some(item => item.name === "full_video_decode" && !item.passed));
  decodeShouldFail = false;

  console.log("Rendered-video QA tests passed: MP4 brands, QuickTime rejection, metadata, decode integrity and encoded silent AAC tracks, audible-audio rejection in silent mode and audible-audio acceptance in audio mode.");
} finally {
  await rm(root, {recursive: true, force: true});
}
