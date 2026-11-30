import assert from "node:assert/strict";
import {mkdtemp, mkdir, readFile, rm, writeFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {cleanupRun} from "./cleanup-run.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "nova-cleanup-test-"));
try {
  await mkdir(path.join(root, "input"), {recursive: true});
  await mkdir(path.join(root, "out"), {recursive: true});
  await mkdir(path.join(root, "public/audio"), {recursive: true});
  await writeFile(path.join(root, "input/brief.json"), "{}");
  await writeFile(path.join(root, "out/video.mp4"), "temporary");
  await writeFile(path.join(root, "public/audio/dialogue.mp3"), "generated");
  await writeFile(path.join(root, "public/audio/sfx.wav"), "generated");
  await writeFile(path.join(root, "public/audio/.gitkeep"), "");
  await writeFile(path.join(root, "src-placeholder.ts"), "permanent");
  await cleanupRun({rootDir: root, profile: "audio"});
  await assert.rejects(readFile(path.join(root, "out/video.mp4")));
  await assert.rejects(readFile(path.join(root, "public/audio/dialogue.mp3")));
  await assert.rejects(readFile(path.join(root, "public/audio/sfx.wav")));
  assert.equal(await readFile(path.join(root, "public/audio/.gitkeep"), "utf8"), "");
  assert.equal(await readFile(path.join(root, "src-placeholder.ts"), "utf8"), "permanent");
  await assert.rejects(cleanupRun({rootDir: root, profile: "unknown"}), /Unknown cleanup profile/);

  await mkdir(path.join(root, "input"), {recursive: true});
  await mkdir(path.join(root, "out"), {recursive: true});
  await writeFile(path.join(root, "input/brief.json"), "{}");
  await writeFile(path.join(root, "out/scenario.json"), "{}");
  await cleanupRun({rootDir: root, profile: "scenario"});
  await assert.rejects(readFile(path.join(root, "input/brief.json")));
  await assert.rejects(readFile(path.join(root, "out/scenario.json")));

  await mkdir(path.join(root, "out"), {recursive: true});
  await writeFile(path.join(root, "out/render.mp4"), "temporary");
  await cleanupRun({rootDir: root, profile: "video"});
  await assert.rejects(readFile(path.join(root, "out/render.mp4")));

  await mkdir(path.join(root, "engine"), {recursive: true});
  await writeFile(path.join(root, "stickstage-commit.txt"), "sha");
  await cleanupRun({rootDir: root, profile: "stickstage"});
  await assert.rejects(readFile(path.join(root, "engine")));
  await assert.rejects(readFile(path.join(root, "stickstage-commit.txt")));
  console.log("Run cleanup tests passed.");
} finally {
  await rm(root, {recursive: true, force: true});
}
