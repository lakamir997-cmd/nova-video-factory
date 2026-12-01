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
await mkdir(root, {recursive: true});
await writeFile(videoPath, Buffer.alloc(20_000));
const metadata = (overrides = {}) => ({
  format: {format_name: "mov,mp4,m4a,3gp,3g2,mj2", duration: "45.000", size: "20000"},
  streams: [
    {codec_type: "video", codec_name: "h264", width: 1080, height: 1920, r_frame_rate: "30/1", avg_frame_rate: "30/1", nb_frames: "1350"},
    ...(overrides.audio ? [{codec_type: "audio", codec_name: "aac"}] : [])
  ],
  ...overrides
});
const run = async (fixture, expectedStatus = 0, mode = "silent") => {
  await writeFile(ffprobePath, `#!/bin/sh\nprintf '%s' '${JSON.stringify(fixture)}'\n`);
  await chmod(ffprobePath, 0o755);
  const reportPath = path.join(root, "report.json");
  const result = spawnSync(process.execPath, [script, videoPath, "45", reportPath, mode], {
    encoding: "utf8", env: {...process.env, FFPROBE_BIN: ffprobePath}
  });
  assert.equal(result.status, expectedStatus, result.stderr || result.stdout);
  return JSON.parse(await readFile(reportPath, "utf8"));
};

try {
  const good = await run(metadata());
  assert.equal(good.status, "passed");
  assert.ok(good.checks.every(item => item.passed));

  const wrongDimensions = await run(metadata({streams: [{codec_type: "video", codec_name: "h264", width: 720, height: 1280, avg_frame_rate: "30/1"}]}), 1);
  assert.equal(wrongDimensions.status, "failed");
  assert.ok(wrongDimensions.checks.some(item => item.name === "width" && !item.passed));

  const unexpectedAudio = await run(metadata({audio: true}), 1);
  assert.ok(unexpectedAudio.checks.some(item => item.name === "audio_mode" && !item.passed));

  const audioAccepted = await run(metadata({audio: true}), 0, "audio");
  assert.equal(audioAccepted.status, "passed");

  console.log("Rendered-video QA tests passed: valid MP4, dimensions, fps, duration, codec and silent/audio mode.");
} finally {
  await rm(root, {recursive: true, force: true});
}
