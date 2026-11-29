import fs from "node:fs";
import path from "node:path";

const root = "episodes";
const files = fs.readdirSync(root).filter((name) => /^episode-.*\.json$/.test(name));
if (files.length === 0) {
  console.error("No episode JSON files found.");
  process.exit(1);
}

const ACTIONS = new Set(["idle","walk","run","turn","look","reach","grab","hold","lift","sit","stand","stumble","fall","recover","point","react"]);
const EXPRESSIONS = new Set(["neutral","happy","sad","angry","surprised","worried"]);
const SHOTS = new Set(["wide","full","medium","close","two-shot","tracking","push-in","pan","tilt"]);
const LOCATIONS = new Set(["forest","desert","city","interior","coast","snow","historical","space","underwater","custom"]);
const unique = (values, label, errors) => {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) errors.push(`duplicate ${label} id "${value}"`);
    seen.add(value);
  }
};

let failed = false;
for (const file of files) {
  const fullPath = path.join(root, file);
  try {
    const episode = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    const errors = [];
    const scenes = Array.isArray(episode.scenes) ? episode.scenes : [];
    if (episode.schemaVersion !== 1) errors.push("schemaVersion must be 1");
    if (!episode.id || !episode.title) errors.push("id and title are required");
    if (episode.language !== "fa-IR") errors.push("language must be fa-IR");
    if (episode.fps !== 30) errors.push("fps must be 30");
    if (episode.width !== 1080 || episode.height !== 1920) errors.push("output dimensions must be 1080x1920");
    if (episode.audio?.provider !== "elevenlabs") errors.push("audio.provider must be elevenlabs");
    if (episode.audio?.backgroundMusic !== false) errors.push("backgroundMusic must be false");
    if (!scenes.length) errors.push("at least one scene is required");
    unique(scenes.map(s => s.id).filter(Boolean), "scene", errors);

    const dialogueIds = [];
    for (const scene of scenes) {
      const label = `scene ${scene.id ?? "(missing id)"}`;
      if (!scene.id || !scene.location?.kind || !scene.location?.name || !scene.location?.visualDescription)
        errors.push(`${label}: complete location data is required`);
      if (!LOCATIONS.has(scene.location?.kind)) errors.push(`${label}: unsupported location kind`);
      if (!Number.isInteger(scene.durationFrames) || scene.durationFrames < 1)
        errors.push(`${label}: durationFrames must be a positive integer`);

      const duration = scene.durationFrames ?? 0;
      const cast = Array.isArray(scene.cast) ? scene.cast : [];
      const castIds = cast.map(t => t.characterId);
      unique(castIds.filter(Boolean), `${label} cast`, errors);
      const propIds = (scene.props ?? []).map(p => p.id);
      unique(propIds.filter(Boolean), `${label} prop`, errors);

      for (const track of cast) {
        if (!track.characterId || !track.start || !Number.isFinite(track.start.x) || !Number.isFinite(track.start.y) || !["left","right"].includes(track.start.facing))
          errors.push(`${label}: invalid starting placement for ${track.characterId ?? "unnamed character"}`);
        for (const action of track.actions ?? []) {
          if (!ACTIONS.has(action.action)) errors.push(`${label}: unsupported action "${action.action}" for ${track.characterId}`);
          if (!Number.isInteger(action.startFrame) || !Number.isInteger(action.durationFrames) || action.startFrame < 0 || action.durationFrames < 1 || action.startFrame + action.durationFrames > duration)
            errors.push(`${label}: action timing is outside the scene for ${track.characterId}`);
          if (action.propId && !propIds.includes(action.propId)) errors.push(`${label}: action references unknown prop "${action.propId}"`);
        }
        for (const expression of track.expressions ?? []) {
          if (!EXPRESSIONS.has(expression.expression)) errors.push(`${label}: unsupported expression "${expression.expression}"`);
          if (!Number.isInteger(expression.startFrame) || !Number.isInteger(expression.durationFrames) || expression.startFrame < 0 || expression.durationFrames < 1 || expression.startFrame + expression.durationFrames > duration)
            errors.push(`${label}: expression timing is outside the scene for ${track.characterId}`);
        }
      }

      const camera = Array.isArray(scene.camera) ? [...scene.camera].sort((a,b) => a.startFrame-b.startFrame) : [];
      if (!camera.length) errors.push(`${label}: camera coverage is required`);
      let cameraCursor = 0;
      for (const shot of camera) {
        if (!SHOTS.has(shot.shot)) errors.push(`${label}: unsupported camera shot "${shot.shot}"`);
        if (!Number.isInteger(shot.startFrame) || !Number.isInteger(shot.durationFrames) || shot.startFrame !== cameraCursor || shot.durationFrames < 1)
          errors.push(`${label}: camera shots must be contiguous, ordered and have positive duration (expected frame ${cameraCursor})`);
        if (shot.focusCharacterId && !castIds.includes(shot.focusCharacterId)) errors.push(`${label}: camera focuses unknown character "${shot.focusCharacterId}"`);
        cameraCursor = (shot.startFrame ?? cameraCursor) + (shot.durationFrames ?? 0);
      }
      if (cameraCursor !== duration) errors.push(`${label}: camera coverage ends at frame ${cameraCursor}, scene ends at ${duration}`);

      for (const line of scene.dialogue ?? []) {
        dialogueIds.push(line.id);
        if (!line.id || !line.speakerId || !castIds.includes(line.speakerId) || typeof line.text !== "string" || !line.text.trim() ||
            !Number.isInteger(line.startFrame) || !Number.isInteger(line.endFrame) || line.startFrame < 0 || line.endFrame <= line.startFrame || line.endFrame > duration)
          errors.push(`${label}: invalid dialogue line or speaker reference`);
      }
      for (const sfx of scene.soundEffects ?? []) {
        if (!sfx.id || !sfx.kind || !Number.isInteger(sfx.frame) || sfx.frame < 0 || sfx.frame >= duration ||
            (sfx.gain !== undefined && (!Number.isFinite(sfx.gain) || sfx.gain < 0 || sfx.gain > 2)))
          errors.push(`${label}: invalid sound-effect event`);
      }
      for (const prop of scene.props ?? []) {
        if (!prop.id || !prop.kind || !Number.isFinite(prop.x) || !Number.isFinite(prop.y))
          errors.push(`${label}: invalid prop definition`);
      }
      if (!Array.isArray(scene.onScreenText)) errors.push(`${label}: onScreenText must be an explicit array (use [] for none)`);
      for (const cue of scene.onScreenText ?? []) {
        if (typeof cue.text !== "string" || !cue.text.trim() || !Number.isInteger(cue.startFrame) || !Number.isInteger(cue.durationFrames) ||
            cue.startFrame < 0 || cue.durationFrames < 1 || cue.startFrame + cue.durationFrames > duration)
          errors.push(`${label}: invalid on-screen text cue`);
      }
    }
    unique(dialogueIds.filter(Boolean), "dialogue", errors);

    if (errors.length) {
      failed = true;
      console.error(`✗ ${file}\n  - ${errors.join("\n  - ")}`);
    } else {
      console.log(`✓ ${file}: ${scenes.length} scene(s) passed structural and timeline checks`);
    }
  } catch (error) {
    failed = true;
    console.error(`✗ ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
if (failed) process.exit(1);
