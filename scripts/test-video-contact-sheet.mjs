import assert from "node:assert/strict";
import {mkdtemp, readFile, rm, writeFile, chmod} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const root = await mkdtemp(path.join(os.tmpdir(), "nova-contact-sheet-"));
const script = fileURLToPath(new URL("./generate-video-contact-sheet.mjs", import.meta.url));
const input = path.join(root, "fixture.mp4");
const output = path.join(root, "contact-sheet.png");
const ffprobe = path.join(root, "ffprobe");
const ffmpeg = path.join(root, "ffmpeg");
const log = path.join(root, "ffmpeg-args.txt");
await writeFile(input, Buffer.alloc(20_000));
await writeFile(ffprobe, "#!/bin/sh\nprintf '45.0\\n'\n");
await chmod(ffprobe, 0o755);

const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/r9sAAAAASUVORK5CYII=";
const makeFfmpeg = (fail = false) => `#!/bin/sh
printf '%s\\n' "$*" > "${log}"
for last do :; done
${fail ? "echo 'render failed' >&2; exit 1" : `printf '%s' '${pngBase64}' | base64 -d > "$last"\nexit 0`}
`;

try {
  await writeFile(ffmpeg, makeFfmpeg());
  await chmod(ffmpeg, 0o755);
  const success = spawnSync(process.execPath, [script, input, output], {
    encoding: "utf8", env: {...process.env, FFPROBE_BIN: ffprobe, FFMPEG_BIN: ffmpeg}
  });
  assert.equal(success.status, 0, success.stderr || success.stdout);
  const bytes = await readFile(output);
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  const args = await readFile(log, "utf8");
  assert.ok(args.includes("fps=6/45"));
  assert.match(args, /tile=3x2/);

  await writeFile(ffmpeg, makeFfmpeg(true));
  const failedRender = spawnSync(process.execPath, [script, input, path.join(root, "failed.png")], {
    encoding: "utf8", env: {...process.env, FFPROBE_BIN: ffprobe, FFMPEG_BIN: ffmpeg}
  });
  assert.equal(failedRender.status, 1);
  assert.match(failedRender.stderr, /render failed/);

  const invalidCount = spawnSync(process.execPath, [script, input, path.join(root, "invalid.png"), "5"], {
    encoding: "utf8", env: {...process.env, FFPROBE_BIN: ffprobe, FFMPEG_BIN: ffmpeg}
  });
  assert.equal(invalidCount.status, 1);
  assert.match(invalidCount.stderr, /Frame count must be 3, 6, 9 or 12/);

  console.log("Video contact-sheet tests passed: duration probing, 3x2 sampling, PNG validation and renderer failure handling.");
} finally {
  await rm(root, {recursive: true, force: true});
}
