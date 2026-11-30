import {lstat, rm} from "node:fs/promises";
import path from "node:path";

const TARGETS = {
  video: ["out"],
  scenario: ["input", "out"],
  stickstage: ["engine", "stickstage-commit.txt", "out"],
  audio: ["out"],
};
const GENERATED_AUDIO = [
  "dialogue.mp3",
  "exam-night-voice.mp3",
  "sfx.wav",
];

export async function cleanupRun({rootDir = process.cwd(), profile}) {
  const targets = TARGETS[profile];
  if (!targets) throw new Error("Unknown cleanup profile.");
  const root = path.resolve(rootDir);
  for (const relative of targets) {
    const target = path.resolve(root, relative);
    if (!target.startsWith(root + path.sep)) throw new Error("Refusing path outside workspace.");
    try {
      const info = await lstat(target);
      if (info.isSymbolicLink()) throw new Error("Refusing to follow symlink: " + relative);
      await rm(target, {recursive: true, force: true, maxRetries: 2, retryDelay: 100});
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
  if (profile === "audio") {
    const audioDir = path.resolve(root, "public/audio");
    for (const filename of GENERATED_AUDIO) {
      const target = path.join(audioDir, filename);
      try {
        const info = await lstat(target);
        if (info.isSymbolicLink()) throw new Error("Refusing to follow generated audio symlink.");
        await rm(target, {force: true});
      } catch (error) {
        if (error?.code !== "ENOENT") throw error;
      }
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const profile = process.argv[2];
  cleanupRun({profile}).then(() => {
    console.log("Temporary run files cleaned (" + profile + ").");
  }).catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
