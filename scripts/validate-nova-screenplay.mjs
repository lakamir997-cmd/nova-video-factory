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
need((doc.cast ?? []).length <= 2, "cast", "the current StickStage adapter supports at most two NOVA characters");
need((doc.cast ?? []).every(x => ["milo","june"].includes(x.id)), "cast", "the current adapter requires stable character ids milo and june");
need(Array.isArray(doc.scenes) && doc.scenes.length > 0, "scenes", "at least one scene is required");
const cast = new Set((doc.cast ?? []).map(x => x.id));
unique((doc.cast ?? []).map(x => x.id), "cast");
unique((doc.scenes ?? []).map(x => x.id), "scenes");
const beatIds = [];
const locationIds = new Set();
const shotKinds = new Set();
const actionKinds = new Set();
const actionSequenceKeys = new Set();
const supportedActions = new Set(["walkTo","look","expression","turn","nod","hop","sit","stand","drop","pickUp","take","offer","inspect","hand-back","gesture","cross-arms","stop-short","raise","freeze","highFive","shove"]);
const supportedLocations = new Set(["office-kitchen","office-hallway","cafe-counter","kitchen","hallway"]);
const supportedTransitions = new Set(["opening","motivated-location-change","match-cut"]);
const supportedFramings = new Set(["wide","medium","close-up","two-shot","medium-two-shot","tracking-wide"]);
const supportedSfx = new Set(["cup-tap","small-reveal-whoosh","ceramic-tick","tiny-fail-sting","record-scratch"]);
const supportedPoses = new Set(["lean-forward","determined","pleading","inspect","slump","caught-in-motion","cross-arms","recoil","arms-crossed","point"]);
const supportedExpressions = new Set(["disbelief","focused","surprised","desperate","confused","defeated","skeptical","worried","embarrassed","deadpan","neutral","happy","angry"]);
for (const [si, scene] of (doc.scenes ?? []).entries()) {
  const at = `scenes[${si}]`;
  need(scene.id && scene.purpose, at, "id and narrative purpose are required");
  need(scene.location, at, "a distinct location is required");
  locationIds.add(scene.location);
  need(supportedLocations.has(scene.location), at + ".location", `no explicit StickStage set mapping for "${scene.location}"`);
  need(scene.transitionIn === undefined || supportedTransitions.has(scene.transitionIn), at + ".transitionIn", "unsupported transition type");
  need(["day", "morning", "afternoon", "sunset", "night"].includes(scene.timeOfDay), at + ".timeOfDay", "use a supported time-of-day label");
  need(Array.isArray(scene.cast) && scene.cast.length > 0, at, "scene cast is required");
  const sceneCast = new Set(scene.cast ?? []);
  for (const actor of scene.cast ?? []) need(cast.has(actor), at + ".cast", `unknown actor "${actor}"`);
  need(scene.camera?.opening && Array.isArray(scene.camera?.coverage), at + ".camera", "opening and coverage are required");
  need(supportedFramings.has(scene.camera?.opening), at + ".camera.opening", "unsupported opening framing");
  for (const framing of scene.camera?.coverage ?? []) need(supportedFramings.has(framing), at + ".camera.coverage", `unsupported framing "${framing}"`);
  need(Array.isArray(scene.ambience), at + ".ambience", "ambience must be an array (empty is allowed)");
  need(Array.isArray(scene.beats) && scene.beats.length > 0, at + ".beats", "at least one beat is required");
  for (const [bi, beat] of (scene.beats ?? []).entries()) {
    const p = `${at}.beats[${bi}]`;
    beatIds.push(beat.id);
    need(beat.id && beat.intent && beat.cause && beat.result && beat.focus, p, "id, intent, cause, result and focus are required");
    const focusExists = sceneCast.has(beat.focus) || (beat.performance?.actions ?? []).some(a => a.target === beat.focus);
    need(focusExists, p + ".focus", `focus "${beat.focus}" must refer to a scene actor or an action target`);
    need(beat.camera?.framing === undefined || supportedFramings.has(beat.camera.framing), p + ".camera.framing", "unsupported beat framing");
    need(Number.isFinite(beat.durationMs) && beat.durationMs >= 250, p + ".durationMs", "must be at least 250ms");
    need(beat.performance && Array.isArray(beat.performance.actions), p + ".performance", "explicit performance actions are required");
    if (beat.performance?.pose) need(supportedPoses.has(beat.performance.pose), p + ".performance.pose", `unsupported pose "${beat.performance.pose}"`);
    if (beat.performance?.expression) need(supportedExpressions.has(beat.performance.expression), p + ".performance.expression", `unsupported expression "${beat.performance.expression}"`);
    if (beat.camera?.punchInAtMs !== undefined) need(beat.camera.punchInAtMs >= 0 && beat.camera.punchInAtMs <= beat.durationMs, p + ".camera.punchInAtMs", "punch-in must occur inside its beat");
    if (beat.camera?.shake !== undefined) need(beat.camera.shake >= 0 && beat.camera.shake <= 1, p + ".camera.shake", "shake intensity must be between 0 and 1");
    if (beat.camera?.shakeAtMs !== undefined) need(beat.camera.shakeAtMs >= 0 && beat.camera.shakeAtMs <= beat.durationMs, p + ".camera.shakeAtMs", "shake must occur inside its beat");
    if (beat.camera?.framing) shotKinds.add(beat.camera.framing);
    const sequenceKey = (beat.performance?.actions ?? []).map(a => `${a.actor}:${a.action}:${a.target ?? ""}`).join("|");
    if (sequenceKey) {
      need(!actionSequenceKeys.has(sequenceKey), p + ".performance.actions", "repeated identical action sequence; vary the acting");
      actionSequenceKeys.add(sequenceKey);
    }
    for (const [ai, action] of (beat.performance?.actions ?? []).entries()) {
      need(supportedActions.has(action.action), `${p}.performance.actions[${ai}].action`, `unsupported action "${action.action}"`);
      need(sceneCast.has(action.actor), `${p}.performance.actions[${ai}].actor`, `actor "${action.actor}" is not present in this scene`);
      if (action.receiver !== undefined) {
        need(sceneCast.has(action.receiver), `${p}.performance.actions[${ai}].receiver`, `receiver "${action.receiver}" is not present in this scene`);
        need(action.receiver !== action.actor, `${p}.performance.actions[${ai}].receiver`, "receiver must differ from the acting character");
      }
      actionKinds.add(action.action);
      need(Number.isFinite(action.atMs ?? 0) && (action.atMs ?? 0) >= 0 && (action.atMs ?? 0) <= beat.durationMs, `${p}.performance.actions[${ai}].atMs`, "action anchor must fall inside its beat");
    }
    if (beat.performance?.listenerReaction) {
      const reaction = beat.performance.listenerReaction;
      need(sceneCast.has(reaction.actor), p + ".performance.listenerReaction.actor", "listener reaction actor must be present in the scene");
      need(reaction.actor !== beat.dialogue?.speaker, p + ".performance.listenerReaction.actor", "listener reaction must belong to someone other than the speaker");
      if (reaction.expression) need(supportedExpressions.has(reaction.expression), p + ".performance.listenerReaction.expression", `unsupported listener expression "${reaction.expression}"`);
      if (reaction.pose) need(supportedPoses.has(reaction.pose), p + ".performance.listenerReaction.pose", `unsupported listener pose "${reaction.pose}"`);
      if (reaction.atMs !== undefined) need(Number.isFinite(reaction.atMs) && reaction.atMs >= 0 && reaction.atMs <= beat.durationMs, p + ".performance.listenerReaction.atMs", "listener reaction must occur inside its beat");
      need(Boolean(reaction.expression || reaction.pose), p + ".performance.listenerReaction", "at least one expression or pose is required");
    }
    if (beat.dialogue) {
      need(sceneCast.has(beat.dialogue.speaker), p + ".dialogue.speaker", "speaker must be present in the scene");
      need(typeof beat.dialogue.text === "string" && beat.dialogue.text.trim().length > 0, p + ".dialogue.text", "spoken text is required");
    }
    for (const [ai, cue] of (beat.audio?.sfx ?? []).entries()) {
      need(Number.isFinite(cue.atMs) && cue.atMs >= 0 && cue.atMs <= beat.durationMs, `${p}.audio.sfx[${ai}]`, "SFX must be anchored inside its beat");
      need(cue.cause, `${p}.audio.sfx[${ai}]`, "every SFX must name its visible cause");
      need(supportedSfx.has(cue.id), `${p}.audio.sfx[${ai}].id`, `unsupported SFX cue "${cue.id}"`);
    }
  }
}
unique(beatIds, "beats");
need(locationIds.size >= 2, "scenes", "at least two visually distinct locations are required");
need((doc.scenes ?? []).every(s => s.beats.every(b => !b.dialogue || ["milo","june"].includes(b.dialogue.speaker))), "dialogue", "every spoken line must belong to a named on-screen character");
need(shotKinds.size >= 2 || (doc.scenes ?? []).some(s => (s.camera?.coverage ?? []).length >= 2), "camera", "use varied shot coverage across the episode");
need(actionKinds.size >= 4, "performance", "use at least four kinds of character actions to avoid static staging");
if (errors.length) {
  console.error("NOVA screenplay validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
const seconds = doc.scenes.flatMap(s => s.beats).reduce((n,b) => n + b.durationMs, 0) / 1000;
console.log(`NOVA screenplay valid: ${doc.episode.id} | ${doc.scenes.length} scenes | ${beatIds.length} beats | ${seconds.toFixed(1)}s | seed ${doc.episode.seed}`);
