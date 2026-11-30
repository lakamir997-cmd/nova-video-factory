import {lstat, realpath, rm} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

const TARGETS = Object.freeze({
  video: ["out"],
  scenario: ["input", "out"],
  production: ["input", "output"],
  stickstage: ["engine", "stickstage-commit.txt", "out"],
  audio: ["out"],
});
const GENERATED_AUDIO = Object.freeze([
  "dialogue.mp3",
  "exam-night-voice.mp3",
  "sfx.wav",
]);

async function assertNoSymlinkPath(root, target) {
  const relative = path.relative(root, target);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Refusing path outside workspace.");
  }
  let current = root;
  for (const segment of relative.split(path.sep)) {
    current = path.join(current, segment);
    try {
      const info = await lstat(current);
      if (info.isSymbolicLink()) {
        throw new Error("Refusing to follow symlink: " + path.relative(root, current));
      }
    } catch (error) {
      if (error?.code === "ENOENT") return false;
      throw error;
    }
  }
  return true;
}

async function removeAllowlistedPath(root, relative, {recursive = true} = {}) {
  const target = path.resolve(root, relative);
  const exists = await assertNoSymlinkPath(root, target);
  if (!exists) return;
  await rm(target, {recursive, force: true, maxRetries: 2, retryDelay: 100});
}

export async function cleanupRun({rootDir = process.cwd(), profile}) {
  const targets = TARGETS[profile];
  if (!targets) throw new Error("Unknown cleanup profile.");

  const requestedRoot = path.resolve(rootDir);
  const rootInfo = await lstat(requestedRoot);
  if (rootInfo.isSymbolicLink() || !rootInfo.isDirectory()) {
    throw new Error("Workspace root must be a real directory, not a symlink.");
  }
  const root = await realpath(requestedRoot);

  for (const relative of targets) {
    await removeAllowlistedPath(root, relative);
  }

  if (profile === "audio") {
    // Check every parent component too: lstat(file) alone does not protect
    // against a symlinked public/ or public/audio/ directory.
    const audioDir = path.resolve(root, "public/audio");
    const directoryExists = await assertNoSymlinkPath(root, audioDir);
    if (!directoryExists) return;
    const directoryInfo = await lstat(audioDir);
    if (!directoryInfo.isDirectory()) {
      throw new Error("Refusing generated audio cleanup: public/audio is not a directory.");
    }
    for (const filename of GENERATED_AUDIO) {
      await removeAllowlistedPath(root, path.join("public/audio", filename), {recursive: false});
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const profile = process.argv[2];
  const rootDir = process.argv[3] ? path.resolve(process.argv[3]) : process.cwd();
  cleanupRun({profile, rootDir}).then(() => {
    console.log("Temporary run files cleaned (" + profile + ").");
  }).catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
