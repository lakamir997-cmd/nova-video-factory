import fs from "node:fs";
import path from "node:path";

const input = process.argv[2] ?? "episodes/nova-demo.screenplay.json";
const out = process.argv[3] ?? "vendor/stick-stage/public/skits/nova-demo/skit.json";
const source = JSON.parse(fs.readFileSync(input, "utf8"));

const expressionMap = {
  disbelief: "shocked", focused: "thinking", surprised: "shocked",
  desperate: "worried", skeptical: "skeptical", worried: "worried", confused: "confused", defeated: "sad",
  neutral: "neutral", happy: "happy", angry: "angry"
};
const poseMap = {
  "lean-forward": "lean-in", determined: "point", pleading: "hold-out",
  inspect: "think", slump: "slump", "caught-in-motion": "recoil",
  "cross-arms": "arms-crossed", recoil: "recoil"
};
const settingMap = {
  "office-kitchen": { setting: "kitchen", features: ["table", "shelf", "window"], description: "A compact office kitchen with a counter, coffee station and daylight." },
  "office-hallway": { setting: "living-room", features: ["door", "shelf", "rug"], description: "A shared office lounge and corridor, visibly distinct from the kitchen." },
  kitchen: { setting: "kitchen" },
  hallway: { setting: "living-room", features: ["door", "shelf"] }
};
const transitionMap = { opening: undefined, "motivated-location-change": "slide", "match-cut": "cut" };
const sfxMap = { "cup-tap": "clack", "small-reveal-whoosh": "whoosh", "ceramic-tick": "click", "tiny-fail-sting": "buzzer" };
const anchor = ms => ({ ms: Math.max(0, Math.round(ms)) });
const propMap = { "empty-cup": "cup", cup: "cup", "coffee-cup": "cup" };
function propFor(action, beat) {
  const prop = action.prop ?? propMap[action.target];
  if (!prop) throw new Error(`No StickStage prop mapping for "${action.target ?? action.prop ?? "unspecified"}" in beat ${beat.id}.`);
  return prop;
}

function actionsFor(beat, scene) {
  const out = [];
  const raw = beat.performance?.actions ?? [];
  const duration = beat.durationMs ?? 1800;
  raw.forEach((a, i) => {
    const at = anchor(Math.min(duration - 80, Math.max(80, a.atMs ?? duration * (0.14 + i * 0.17))));
    const actorIndex = scene.cast.indexOf(a.actor);
    const actorMark = actorIndex <= 0 ? "left" : "right";
    if (a.action === "walkTo") {
      const mark = a.mark ?? (a.target === "exit" ? "off-right" : a.target === "entrance" ? "off-left" : actorMark === "left" ? "center" : "right");
      out.push({ do: "walkTo", who: a.actor, mark, speed: a.speed === "run" ? "run" : "walk", at });
    } else if (a.action === "look") {
      const to = ["june", "milo"].includes(a.target) ? a.target : { x: a.target === "exit" ? 0.88 : 0.5, y: 0.45 };
      out.push({ do: "look", who: a.actor, to, at });
    } else if (a.action === "expression") {
      out.push({ do: "expression", who: a.actor, expression: expressionMap[a.value] ?? "neutral", at });
    } else if (a.action === "turn") out.push({ do: "turn", who: a.actor, ...(a.facing ? { facing: a.facing } : {}), at });
    else if (a.action === "nod") out.push({ do: "nod", who: a.actor, at });
    else if (a.action === "hop") out.push({ do: "hop", who: a.actor, at, height: a.height ?? 0.08 });
    else if (a.action === "sit") out.push({ do: "sit", who: a.actor, at });
    else if (a.action === "stand") out.push({ do: "stand", who: a.actor, at });
    else if (a.action === "drop") out.push({ do: "drop", who: a.actor, hand: "R", at });
    else if (a.action === "pickUp") out.push({ do: "hold", who: a.actor, prop: propFor(a, beat), hand: "R", at });
    else if (a.action === "take") {
      const giver = raw.find(x => x.action === "offer" && x.target === a.target) ?? { actor: a.actor === "june" ? "milo" : "june" };
      out.push({ do: "putAway", who: giver.actor, hand: "R", at });
      out.push({ do: "hold", who: a.actor, prop: propFor(a, beat), hand: "R", at });
    } else if (a.action === "offer") {
      out.push({ do: "hold", who: a.actor, prop: propFor(a, beat), hand: "R", at });
      out.push({ do: "pose", who: a.actor, pose: "hold-out", at, durationFrames: 12 });
    }
    else if (a.action === "inspect") out.push({ do: "look", who: a.actor, to: { x: 0.5, y: 0.56 }, at });
    else if (a.action === "hand-back") {
      out.push({ do: "putAway", who: a.actor, hand: "R", at });
      const receiver = a.receiver ?? raw.find(x => x.action === "freeze" && x.actor !== a.actor)?.actor;
      if (!receiver || !scene.cast.includes(receiver) || receiver === a.actor)
        throw new Error(`hand-back in beat ${beat.id} needs a different in-scene receiver (set receiver).`);
      out.push({ do: "hold", who: receiver, prop: propFor(a, beat), hand: "R", at });
    } else if (a.action === "gesture") out.push({ do: "pose", who: a.actor, pose: "hold-out", at, durationFrames: 10 });
    else if (a.action === "cross-arms") out.push({ do: "pose", who: a.actor, pose: "arms-crossed", at, durationFrames: 10 });
    else if (a.action === "stop-short") {
      out.push({ do: "hop", who: a.actor, at, height: 0.06 });
      out.push({ do: "pose", who: a.actor, pose: "recoil", at, durationFrames: 8 });
    } else if (a.action === "raise") out.push({ do: "pose", who: a.actor, pose: "hold-up", at, durationFrames: 8 });
    else if (a.action === "freeze") out.push({ do: "pose", who: a.actor, pose: "idle", at });
    else if (a.action === "highFive" && a.target) out.push({ do: "highFive", who: a.actor, with: a.target, at });
    else if (a.action === "shove" && a.target) out.push({ do: "shove", who: a.actor, target: a.target, at, distance: 0.1 });
    else throw new Error(`Unsupported screenplay action "${a.action}" in beat ${beat.id}; refusing to silently omit it.`);
  });
  const listener = beat.performance?.listenerReaction;
  if (listener) {
    if (!scene.cast.includes(listener.actor)) throw new Error(`Listener reaction actor "${listener.actor}" is not in scene ${scene.id} (beat ${beat.id}).`);
    const at = anchor(Math.min(duration - 80, Math.max(80, listener.atMs ?? duration * 0.62)));
    if (listener.expression) {
      const expression = expressionMap[listener.expression];
      if (!expression) throw new Error(`Unsupported listener expression "${listener.expression}" in beat ${beat.id}.`);
      out.push({ do: "expression", who: listener.actor, expression, at });
    }
    if (listener.pose) {
      const pose = poseMap[listener.pose];
      if (!pose) throw new Error(`Unsupported listener pose "${listener.pose}" in beat ${beat.id}.`);
      out.push({ do: "pose", who: listener.actor, pose, at, durationFrames: 12 });
    }
    if (beat.dialogue?.speaker && listener.actor !== beat.dialogue.speaker)
      out.push({ do: "look", who: listener.actor, to: beat.dialogue.speaker, at });
  }
  const focusActor = ["milo", "june"].includes(beat.focus) ? beat.focus : raw.find(a => ["milo", "june"].includes(a.actor))?.actor ?? beat.dialogue?.speaker;
  const p = beat.performance ?? {};
  if (focusActor && p.pose && poseMap[p.pose] && !out.some(a => a.do === "pose" && a.who === focusActor))
    out.push({ do: "pose", who: focusActor, pose: poseMap[p.pose], at: anchor(duration * 0.35), durationFrames: 10 });
  if (focusActor && p.expression && expressionMap[p.expression] && !out.some(a => a.do === "expression" && a.who === focusActor))
    out.push({ do: "expression", who: focusActor, expression: expressionMap[p.expression], at: anchor(duration * 0.22) });
  if (focusActor && ["milo", "june"].includes(p.gaze))
    out.push({ do: "look", who: focusActor, to: p.gaze, at: anchor(duration * 0.55) });
  return out;
}

function shotFor(scene, beat, index) {
  const cast = scene.cast ?? source.cast.map(c => c.id);
  const actionFocus = (beat.performance?.actions ?? []).find(a => cast.includes(a.actor))?.actor;
  const focus = cast.includes(beat.focus) ? beat.focus
    : (beat.dialogue?.speaker && cast.includes(beat.dialogue.speaker) ? beat.dialogue.speaker : actionFocus);
  const coverage = scene.camera?.coverage ?? [];
  const candidate = beat.camera?.framing ?? (index === 0 ? scene.camera?.opening : coverage[(index - 1) % Math.max(coverage.length, 1)]);
  const framing = candidate === "close-up" ? "close"
    : candidate === "medium" ? "medium"
    : candidate === "tracking-wide" || candidate === "wide" ? "wide"
    : candidate === "two-shot" || candidate === "medium-two-shot" ? "two"
    : (cast.length > 1 ? "two" : "medium");
  const result = { framing: ["close", "medium", "extreme"].includes(framing) && focus && cast.includes(focus) ? framing : (framing === "two" && cast.length > 1 ? "two" : "wide"), cut: true };
  if (["close", "medium", "extreme"].includes(result.framing) && focus && cast.includes(focus)) result.on = focus;
  if (beat.camera?.punchIn && focus) result.punchIn = { on: focus, at: anchor(beat.camera.punchInAtMs ?? 450) };
  if (beat.camera?.shake) result.shake = { at: anchor(beat.camera.shakeAtMs ?? 0), durationMs: beat.camera.shakeDurationMs ?? 300, intensity: beat.camera.shake };
  return result;
}

const allBeats = source.scenes.flatMap(s => s.beats);
const lastSpokenId = [...allBeats].reverse().find(b => b.dialogue?.text)?.id;
const doc = {
  schemaVersion: 2,
  meta: { title: source.episode.title, description: "NOVA Persian short with directed acting, motivated cuts and prop continuity.", fps: source.episode.fps ?? 30, aspect: source.episode.aspectRatio ?? "9:16", language: source.episode.language ?? "fa", syntheticVoices: true },
  cast: source.cast.map((c, i) => ({ id: c.id, character: i === 0 ? "milo" : "june", mark: i === 0 ? "left" : "right", expression: "neutral" })),
  overlay: { subtitles: false },
  timing: { leadInMs: 250, gapMs: 180, tailMs: 650 },
  speechMotion: "auto",
  style: "classic",
  coldOpen: "none",
  scenes: source.scenes.map((scene, index) => {
    const place = settingMap[scene.location];
    if (!place) throw new Error(`Unsupported location "${scene.location}" in scene ${scene.id}; add an explicit StickStage set mapping instead of falling back to kitchen.`);
    if (scene.transitionIn && !(scene.transitionIn in transitionMap)) throw new Error(`Unsupported transition "${scene.transitionIn}" in scene ${scene.id}.`);
    if (scene.ambience?.length) console.warn(`NOVA warning: scene ${scene.id} requests ambience [${scene.ambience.join(", ")}], but the current StickStage adapter has no ambience-bed adapter; these cues are not rendered.`);
    if (scene.camera?.movement) console.warn(`NOVA warning: scene ${scene.id} camera movement "${scene.camera.movement}" is descriptive only; native camera movement is not compiled yet.`);
    return {
      id: scene.id,
      place: { ...place, time: scene.timeOfDay === "night" ? "night" : scene.timeOfDay === "sunset" ? "sunset" : "day", seed: scene.setSeed ?? source.episode.seed + index * 7919, look: scene.look ?? "pastel" },
      cast: scene.cast.map((id, i) => ({ id, mark: i === 0 ? "left" : "right" })),
      transition: index === 0 ? undefined : { type: transitionMap[scene.transitionIn] ?? "fade", durationMs: scene.transitionDurationMs ?? 520 },
      beats: scene.beats.map((beat, beatIndex) => ({
        id: beat.id,
        ...(beat.dialogue ? { speaker: beat.dialogue.speaker, line: beat.dialogue.text, delivery: beat.dialogue.delivery } : { silent: true, durationMs: beat.durationMs }),
        ...(beat.dialogue ? { holdAfterMs: beat.timing?.holdAfterMs ?? Math.max(350, beat.durationMs - 1150), pauseBeforeMs: beat.timing?.pauseBeforeMs ?? 0 } : {}),
        ...(beat.dialogue ? { expression: expressionMap[beat.performance?.expression] ?? "neutral" } : {}),
        punchline: beat.id === lastSpokenId,
        shot: shotFor(scene, beat, beatIndex),
        actions: actionsFor(beat, scene),
        sfx: (beat.audio?.sfx ?? []).map(cue => {
          const id = sfxMap[cue.id];
          if (!id) throw new Error(`Unsupported SFX cue "${cue.id}" in beat ${beat.id}; refusing to silently omit it.`);
          return { id, at: anchor(cue.atMs ?? 0), volume: cue.id === "tiny-fail-sting" ? 0.55 : 0.42 };
        })
      }))
    };
  })
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log(`Compiled NOVA screenplay to StickStage skit schema: ${out} (${doc.scenes.length} scenes, ${allBeats.length} beats)`);
