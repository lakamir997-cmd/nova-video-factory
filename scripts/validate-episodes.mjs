import fs from "node:fs";
import path from "node:path";

const root = "episodes";
const files = fs.readdirSync(root).filter((name) => /^episode-.*\.json$/.test(name));
if (files.length === 0) {
  console.error("No episode JSON files found.");
  process.exit(1);
}

let failed = false;
for (const file of files) {
  const fullPath = path.join(root, file);
  try {
    const episode = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    const errors = [];
    if (episode.schemaVersion !== 1) errors.push("schemaVersion must be 1");
    if (!episode.id || !episode.title) errors.push("id and title are required");
    if (episode.language !== "fa-IR") errors.push("language must be fa-IR");
    if (episode.fps !== 30) errors.push("fps must be 30");
    if (episode.audio?.provider !== "elevenlabs") errors.push("audio.provider must be elevenlabs");
    if (episode.audio?.backgroundMusic !== false) errors.push("backgroundMusic must be false");
    if (!Array.isArray(episode.scenes) || episode.scenes.length === 0) errors.push("at least one scene is required");

    for (const scene of episode.scenes ?? []) {
      if (!scene.id || !scene.location?.kind || !scene.location?.name) errors.push(`scene ${scene.id ?? "(missing id)"} needs location data`);
      if (!Number.isInteger(scene.durationFrames) || scene.durationFrames < 1) errors.push(`scene ${scene.id}: durationFrames must be a positive integer`);
      for (const track of scene.cast ?? []) {
        for (const action of track.actions ?? []) {
          if (!Number.isInteger(action.startFrame) || !Number.isInteger(action.durationFrames) || action.startFrame < 0 || action.durationFrames < 1) {
            errors.push(`scene ${scene.id}: invalid action timing for ${track.characterId}`);
          }
        }
      }
      for (const line of scene.dialogue ?? []) {
        if (!line.id || !line.speakerId || !line.text || line.endFrame <= line.startFrame) errors.push(`scene ${scene.id}: invalid dialogue line`);
      }
      if (!Array.isArray(scene.onScreenText)) errors.push(`scene ${scene.id}: onScreenText must be an explicit array (use [] for none)`);
    }

    if (errors.length) {
      failed = true;
      console.error(`✗ ${file}\n  - ${errors.join("\n  - ")}`);
    } else {
      console.log(`✓ ${file}: ${episode.scenes.length} scene(s)`);
    }
  } catch (error) {
    failed = true;
    console.error(`✗ ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
if (failed) process.exit(1);
