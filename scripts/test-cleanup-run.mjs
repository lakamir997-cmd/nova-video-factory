import assert from "node:assert/strict";
import {mkdtemp, mkdir, readFile, rm, symlink, writeFile, lstat} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {cleanupRun} from "./cleanup-run.mjs";

const temp = await mkdtemp(path.join(os.tmpdir(), "nova-cleanup-suite-"));
const roots = [];
const makeRoot = async (name) => {
  const root = path.join(temp, name);
  await mkdir(root, {recursive: true});
  roots.push(root);
  return root;
};
const exists = async (file) => {
  try { await lstat(file); return true; } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
};
const put = async (root, relative, value = "temporary") => {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), {recursive: true});
  await writeFile(file, value);
  return file;
};

try {
  // All profiles, repeatability, and permanent source preservation.
  for (const profile of ["video", "scenario", "production", "stickstage", "audio"]) {
    const root = await makeRoot("profile-" + profile);
    await put(root, "src/engine.ts", "permanent");
    await put(root, "public/audio/.gitkeep", "");
    if (profile === "video" || profile === "audio") await put(root, "out/render.mp4");
    if (profile === "production") {
      await put(root, "input/brief.json");
      await put(root, "output/scenario.json");
      await put(root, "output/nova-video.mp4");
      await put(root, "output/run-manifest.json");
    }
    if (profile === "scenario") {
      await put(root, "input/brief.json");
      await put(root, "out/scenario.json");
    }
    if (profile === "stickstage") {
      await put(root, "engine/generated.json");
      await put(root, "stickstage-commit.txt");
      await put(root, "out/render.mp4");
    }
    if (profile === "audio") {
      for (const file of ["dialogue.mp3", "exam-night-voice.mp3", "sfx.wav"]) {
        await put(root, "public/audio/" + file);
      }
      await put(root, "public/audio/user-approved-permanent.wav", "keep");
    }
    await cleanupRun({rootDir: root, profile});
    await cleanupRun({rootDir: root, profile}); // idempotent
    for (const target of ({
      video: ["out"],
      scenario: ["input", "out"],
      production: ["input", "output"],
      stickstage: ["engine", "stickstage-commit.txt", "out"],
      audio: ["out", "public/audio/dialogue.mp3", "public/audio/exam-night-voice.mp3", "public/audio/sfx.wav"],
    })[profile]) {
      assert.equal(await exists(path.join(root, target)), false, profile + " should remove " + target);
    }
    assert.equal(await readFile(path.join(root, "src/engine.ts"), "utf8"), "permanent");
    assert.equal(await readFile(path.join(root, "public/audio/.gitkeep"), "utf8"), "");
    if (profile === "audio") {
      assert.equal(await readFile(path.join(root, "public/audio/user-approved-permanent.wav"), "utf8"), "keep");
    }
  }

  // Absent directories are a safe no-op for every profile.
  const empty = await makeRoot("empty");
  for (const profile of ["video", "scenario", "production", "stickstage", "audio"]) {
    await cleanupRun({rootDir: empty, profile});
  }

  // A failed run still gets its temporary workspace removed by the same cleanup API.
  const failed = await makeRoot("simulated-failure");
  await put(failed, "out/partial-render.mp4");
  await put(failed, "input/partial-brief.json");
  try { throw new Error("simulated render failure"); } catch {
    await cleanupRun({rootDir: failed, profile: "scenario"});
  }
  assert.equal(await exists(path.join(failed, "out")), false);
  assert.equal(await exists(path.join(failed, "input")), false);

  // Independent runs: cleaning one workspace must never touch another.
  const runA = await makeRoot("run-A-topic-alpha");
  const runB = await makeRoot("run-B-topic-beta");
  await put(runA, "out/topic-alpha.json", "alpha");
  await put(runB, "out/topic-beta.json", "beta");
  await cleanupRun({rootDir: runA, profile: "video"});
  assert.equal(await exists(path.join(runA, "out")), false);
  assert.equal(await readFile(path.join(runB, "out/topic-beta.json"), "utf8"), "beta");

  // The CLI accepts a run-specific root, matching the production workflow.
  const cliRun = await makeRoot("cli-run");
  await put(cliRun, "input/brief.json");
  await put(cliRun, "output/video.mp4");
  const cleanupScript = fileURLToPath(new URL("./cleanup-run.mjs", import.meta.url));
  const cli = spawnSync(process.execPath, [cleanupScript, "production", cliRun], {encoding: "utf8"});
  assert.equal(cli.status, 0, cli.stderr || cli.stdout);
  assert.equal(await exists(path.join(cliRun, "input")), false);
  assert.equal(await exists(path.join(cliRun, "output")), false);

  // Symlink targets and symlinked parents must be rejected without touching outside data.
  const outside = await makeRoot("outside");
  await put(outside, "keep.txt", "safe");
  const symlinkRoot = await makeRoot("symlink-target");
  await symlink(outside, path.join(symlinkRoot, "out"), "dir");
  await assert.rejects(cleanupRun({rootDir: symlinkRoot, profile: "video"}), /symlink/);
  assert.equal(await readFile(path.join(outside, "keep.txt"), "utf8"), "safe");

  const audioLinkRoot = await makeRoot("symlink-audio-parent");
  await symlink(outside, path.join(audioLinkRoot, "public"), "dir");
  await assert.rejects(cleanupRun({rootDir: audioLinkRoot, profile: "audio"}), /symlink/);
  assert.equal(await readFile(path.join(outside, "keep.txt"), "utf8"), "safe");

  const fileLinkRoot = await makeRoot("symlink-audio-file");
  await put(fileLinkRoot, "public/audio/.gitkeep", "");
  await symlink(path.join(outside, "keep.txt"), path.join(fileLinkRoot, "public/audio/dialogue.mp3"));
  await assert.rejects(cleanupRun({rootDir: fileLinkRoot, profile: "audio"}), /symlink/);
  assert.equal(await readFile(path.join(outside, "keep.txt"), "utf8"), "safe");

  await assert.rejects(cleanupRun({rootDir: empty, profile: "unknown"}), /Unknown cleanup profile/);
  await assert.rejects(cleanupRun({rootDir: path.join(temp, "missing-root"), profile: "video"}));
  console.log("Run cleanup integration tests passed: profiles, idempotency, absent paths, failure cleanup, run isolation, permanent assets, and symlink safety.");
} finally {
  await rm(temp, {recursive: true, force: true});
}
