import fs from "node:fs";
import path from "node:path";

const file = process.argv[2] ?? "episodes/nova-demo.screenplay.json";
const doc = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];
const need = (ok, at, message) => { if (!ok) errors.push(`${at}: ${message}`); };
const unique = (items, at) => {
  const seen = new Set();
  for (const value of items) {
    need(!seen.has(value), at, `duplicate id "${value}"`);
    seen.add(value);
  }
};
need(doc.schemaVersion === 1, "schemaVersion", "must be 1");
need(typeof doc.episode?.id === "string" && doc.episode.id.length > 0, "episode.id", "is required");
need(doc.episode?.language === "fa", "episode.language", "NOVA episodes must currently use Persian dialogue");
need(Number.isInteger(doc.episode?.seed), "episode.seed", "must be an integer so the render is reproducible");
need(doc.episode?.music === false, "episode.music", "must remain false unless explicitly enabled");
need(Array.isArray(doc.cast) && doc.cast.length > 0, "cast", "at least one actor is required");
need(Array.isArray(doc.scenes) && doc.scenes.length > 0, "scenes", "at least one scene is required");
const cast = new Set((doc.cast ?? []).map(x => x.id));
unique((doc.cast ?? []).map(x => x.id), "cast");
unique((doc.scenes ?? []).map(x => x.id), "scenes");
const beatIds = [];\nconst locationIds = new Set();\nconst shotKinds = new Set();\nconst actionKinds = new Set();\nconst actionSequenceKeys = new Set();
for (const [si, scene] of (doc.scenes ?? []).entries()) {
  const at = `scenes[${si}]`;
  need(scene.id && scene.purpose, at, "id and narrative purpose are required");
  need(scene.location, at, "a distinct location is required");
  locationIds.add(scene.location);
  need(["day", "morning", "afternoon", "sunset", "night"].includes(scene.timeOfDay), at + ".timeOfDay", "use a supported time-of-day label");
  need(Array.isArray(scene.cast) && scene.cast.length > 0, at, "scene cast is required");
  for (const actor of scene.cast ?? []) need(cast.has(actor), at + ".cast", `unknown actor "${actor}"`);
  need(scene.camera?.opening && Array.isArray(scene.camera?.coverage), at + ".camera", "opening and coverage are required");
  need(Array.isArray(scene.ambience), at + ".ambience", "ambience must be an array (empty is allowed)");
  need(Array.isArray(scene.beats) && scene.beats.length > 0, at + ".beats", "at least one beat is required");
  for (const [bi, beat] of (scene.beats ?? []).entries()) {
    const p = `${at}.beats[${bi}]`;
    beatIds.push(beat.id);
    need(beat.id && beat.intent && beat.cause && beat.result && beat.focus, p, "id, intent, cause, result and focus are required");
    need(Number.isFinite(beat.durationMs) && beat.durationMs >= 250, p + ".durationMs", "must be at least 250ms");
    need(beat.performance && Array.isArray(beat.performance.actions), p + ".performance", "explicit performance actions are required");
    if (beat.camera?.framing) shotKinds.add(beat.camera.framing);
    const sequenceKey = (beat.performance?.actions ?? []).map(a => `${a.actor}:${a.action}:${a.target ?? ""}`).join("|");
    if (sequenceKey) {
      need(!actionSequenceKeys.has(sequenceKey), p + ".performance.actions", "repeated identical action sequence; vary the acting");
      actionSequenceKeys.add(sequenceKey);
    }
    for (const [ai, action] of (beat.performance?.actions ?? []).entries()) {
      need(cast.has(action.actor), `${p}.performance.actions[${ai}]`, `unknown actor "${action.actor}"`);
      actionKinds.add(action.action);
      need(Number.isFinite(action.atMs ?? 0) && (action.atMs ?? 0) >= 0 && (action.atMs ?? 0) <= beat.durationMs, `${p}.performance.actions[${ai}].atMs`, "action anchor must fall inside its beat");
    }
    if (beat.dialogue) {
      need(cast.has(beat.dialogue.speaker), p + ".dialogue.speaker", "speaker must be in the cast");
      need(typeof beat.dialogue.text === "string" && beat.dialogue.text.trim().length > 0, p + ".dialogue.text", "spoken text is required");
    }
    for (const [ai, cue] of (beat.audio?.sfx ?? []).entries()) {
      need(Number.isFinite(cue.atMs) && cue.atMs >= 0 && cue.atMs <= beat.durationMs, `${p}.audio.sfx[${ai}]`, "SFX must be anchored inside its beat");
      need(cue.cause, `${p}.audio.sfx[${ai}]`, "every SFX must name its visible cause");
    }
  }
}
unique(beatIds, "beats");
need(locationIds.size >= 2, "scenes", "at least two visually distinct locations are required");
need(shotKinds.size >= 2 || (doc.scenes ?? []).some(s => (s.camera?.coverage ?? []).length >= 2), "camera", "use varied shot coverage across the episode");
need(actionKinds.size >= 4, "performance", "use at least four kinds of character actions to avoid static staging");
if (errors.length) {
  console.error("NOVA screenplay validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
const seconds = doc.scenes.flatMap(s => s.beats).reduce((n,b) => n + b.durationMs, 0) / 1000;
console.log(`NOVA screenplay valid: ${doc.episode.id} | ${doc.scenes.length} scenes | ${beatIds.length} beats | ${seconds.toFixed(1)}s | seed ${doc.episode.seed}`);
