import fs from "node:fs";
import path from "node:path";

const input = process.argv[2] ?? "episodes/nova-demo.screenplay.json";
const out = process.argv[3] ?? "vendor/stick-stage/public/skits/nova-demo/skit.json";
const source = JSON.parse(fs.readFileSync(input, "utf8"));

const expressionMap = {
  disbelief: "shocked", focused: "thinking", surprised: "shocked",
  desperate: "worried", confused: "confused", defeated: "sad",
  neutral: "neutral", happy: "happy", angry: "angry"
};
const poseMap = {
  "lean-forward": "lean-in", determined: "point", pleading: "hold-out",
  inspect: "think", slump: "slump", "caught-in-motion": "recoil",
  "cross-arms": "arms-crossed", "hold-up": "hold-up", recoil: "recoil"
};
const settingMap = {
  "office-kitchen": { setting: "kitchen", features: ["table", "shelf", "window"], description: "A compact office kitchen with a counter, coffee station and daylight." },
  "office-hallway": { setting: "living-room", features: ["door", "shelf", "rug"], description: "A shared office lounge and corridor, visibly distinct from the kitchen." },
  kitchen: { setting: "kitchen" },
  hallway: { setting: "living-room", features: ["door", "shelf"] }
};
const transitionMap = { opening: undefined, "motivated-location-change": "slide", "match-cut": "cut" };
const sfxMap = {
  "cup-tap": "clack",
  "small-reveal-whoosh": "whoosh",
  "ceramic-tick": "click",
  "tiny-fail-sting": "buzzer"
};
const toAnchor = (ms) => ({ ms: Math.max(0, Math.round(ms)) });

function actionsFor(beat, scene) {
  const actions = [];
  const p = beat.performance ?? {};
  const raw = p.actions ?? [];
  const duration = beat.durationMs ?? 1800;
  // Spread acting across the beat. Simultaneous zero-frame actions were collapsing into static poses.
  raw.forEach((a, i) => {
    const at = toAnchor(Math.min(duration - 80, Math.max(80, duration * (0.16 + i * 0.19))));
    if (a.action === "walkTo") actions.push({ do: "walkTo", who: a.actor, mark: a.mark ?? (a.target === "exit" ? "off-right" : a.target === "entrance" ? "off-left" : actorMark === "left" ? "center" : "right"), speed: a.speed === "run" ? "run" : "walk", at });
    else if (a.action === "look") {
      const to = ["june", "milo"].includes(a.target) ? a.target : { x: 0.5, y: 0.42 };
      actions.push({ do: "look", who: a.actor, to, at });
    } else if (a.action === "expression") actions.push({ do: "expression", who: a.actor, expression: expressionMap[a.value] ?? "neutral", at });
    else if (a.action === "turn") actions.push({ do: "turn", who: a.actor, ...(a.facing ? { facing: a.facing } : {}), at });
    else if (a.action === "nod") actions.push({ do: "nod", who: a.actor, at });
    else if (a.action === "hop") actions.push({ do: "hop", who: a.actor, at, height: a.height ?? 0.08 });
    else if (a.action === "sit") actions.push({ do: "sit", who: a.actor, at });
    else if (a.action === "stand") actions.push({ do: "stand", who: a.actor, at });
    else if (a.action === "drop") actions.push({ do: "drop", who: a.actor, hand: "R", at });
    else if (a.action === "pickUp") actions.push({ do: "hold", who: a.actor, prop: "cup", hand: "R", at });
    else if (a.action === "take") {
      // A hand-off is a state change for both actors, not two unrelated cup poses.
      const giver = raw.find(x => x.action === "offer" && x.target === a.target) ?? { actor: a.actor === "june" ? "milo" : "june" };
      if (giver) actions.push({ do: "putAway", who: giver.actor, hand: "R", at });
      actions.push({ do: "hold", who: a.actor, prop: "cup", hand: "R", at });
    } else if (a.action === "offer") actions.push({ do: "hold", who: a.actor, prop: "cup", hand: "R", at });
    else if (a.action === "inspect") actions.push({ do: "look", who: a.actor, to: { x: 0.5, y: 0.56 }, at });
    else if (a.action === "hand-back") {
      actions.push({ do: "putAway", who: a.actor, hand: "R", at });
      const receiver = raw.find(x => x.action === "freeze")?.actor;
      if (receiver) actions.push({ do: "hold", who: receiver, prop: "cup", hand: "R", at });
    } else if (a.action === "gesture") actions.push({ do: "pose", who: a.actor, pose: "hold-out", at, durationFrames: 10 });
    else if (a.action === "cross-arms") actions.push({ do: "pose", who: a.actor, pose: "arms-crossed", at, durationFrames: 10 });
    else if (a.action === "stop-short") {
      actions.push({ do: "hop", who: a.actor, at, height: 0.06 });
      actions.push({ do: "pose", who: a.actor, pose: "recoil", at, durationFrames: 8 });
    }
    else if (a.action === "raise") actions.push({ do: "pose", who: a.actor, pose: "hold-up", at, durationFrames: 8 });
    else if (a.action === "freeze") actions.push({ do: "pose", who: a.actor, pose: "idle", at });
    else if (a.action === "highFive" && a.target) actions.push({ do: "highFive", who: a.actor, with: a.target, at });
    else if (a.action === "shove" && a.target) actions.push({ do: "shove", who: a.actor, target: a.target, at, distance: 0.1 });
  });
  const focusActor = ["milo", "june"].includes(beat.focus)
    ? beat.focus
    : raw.find(a => ["milo", "june"].includes(a.actor))?.actor ?? beat.dialogue?.speaker;
  if (focusActor && p.pose && poseMap[p.pose] && !actions.some(a => a.do === "pose" && a.who === focusActor))
    actions.push({ do: "pose", who: focusActor, pose: poseMap[p.pose], at: toAnchor(duration * 0.35), durationFrames: 10 });
  if (focusActor && p.expression && expressionMap[p.expression] && !actions.some(a => a.do === "expression" && a.who === focusActor))
    actions.push({ do: "expression", who: focusActor, expression: expressionMap[p.expression], at: toAnchor(duration * 0.22) });
  if (focusActor && ["milo", "june"].includes(p.gaze))
    actions.push({ do: "look", who: focusActor, to: p.gaze, at: toAnchor(duration * 0.55) });
  return actions;
}

function shotFor(scene, beat, index) {
  const cast = scene.cast ?? source.cast.map(c => c.id);
  const focus = ["milo", "june"].includes(beat.focus) ? beat.focus : beat.dialogue?.speaker;
  const coverage = scene.camera?.coverage ?? [];
  const candidate = beat.camera?.framing ?? coverage[index % Math.max(coverage.length, 1)];
  const framing = candidate === "close-up" ? "close"
    : candidate === "medium" ? "medium"
    : candidate === "tracking-wide" ? "wide"
    : candidate === "wide" ? "wide"
    : candidate === "two-shot" || candidate === "medium-two-shot" ? "two"
    : (cast.length > 1 ? "two" : "medium");
  if (["close", "medium", "extreme"].includes(framing) && focus && cast.includes(focus))
    return { framing, on: focus, cut: true };
  return { framing: cast.length > 1 && framing === "two" ? "two" : "wide", cut: true };
}

const allBeats = source.scenes.flatMap(s => s.beats);
const lastSpokenId = [...allBeats].reverse().find(b => b.dialogue?.text)?.id;
const doc = {
  schemaVersion: 2,
  meta: {
    title: source.episode.title,
    description: "NOVA-generated Persian short, directed with staged acting, motivated cuts and continuous prop state.",
    fps: source.episode.fps ?? 30,
    aspect: source.episode.aspectRatio ?? "9:16",
    language: source.episode.language ?? "fa",
    syntheticVoices: true
  },
  cast: source.cast.map((c, i) => ({
    id: c.id, character: i === 0 ? "milo" : "june",
    mark: i === 0 ? "left" : "right", expression: "neutral"
  })),
  overlay: { subtitles: false },
  timing: { leadInMs: 250, gapMs: 180, tailMs: 650 },
  speechMotion: "auto",
  style: "classic",
  coldOpen: "none",
  scenes: source.scenes.map((scene, index) => {
    const place = settingMap[scene.location] ?? settingMap.kitchen;
    return {
      id: scene.id,
      place: { ...place, time: scene.timeOfDay === "night" ? "night" : scene.timeOfDay === "sunset" ? "sunset" : "day", seed: scene.setSeed ?? source.episode.seed + index * 7919, look: scene.look ?? "pastel" },
      cast: scene.cast.map((id, i) => ({ id, mark: i === 0 ? "left" : "right" })),
      transition: index === 0 ? undefined : { type: transitionMap[scene.transitionIn] ?? "fade", durationMs: scene.transitionDurationMs ?? 520 },
      beats: scene.beats.map((beat, beatIndex) => ({
        id: beat.id,
        ...(beat.dialogue ? { speaker: beat.dialogue.speaker, line: beat.dialogue.text, delivery: beat.dialogue.delivery } : { silent: true, durationMs: beat.durationMs }),
        ...(beat.dialogue ? { holdAfterMs: beat.timing?.holdAfterMs ?? Math.max(350, beat.durationMs - 1150), pauseBeforeMs: beat.timing?.pauseBeforeMs ?? 0, delivery: beat.dialogue.delivery } : { durationMs: beat.durationMs }),
        ...(beat.dialogue ? { expression: expressionMap[beat.performance?.expression] ?? "neutral" } : {}),
        punchline: beat.id === lastSpokenId,
        shot: shotFor(scene, beat, beatIndex),
        actions: actionsFor(beat, scene),
        sfx: (beat.audio?.sfx ?? []).flatMap(cue => sfxMap[cue.id] ? [{ id: sfxMap[cue.id], at: toAnchor(cue.atMs ?? 0), volume: cue.id === "tiny-fail-sting" ? 0.55 : 0.42 }] : [])
      }))
    };
  })
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log(`Compiled NOVA screenplay to StickStage skit schema: ${out} (${doc.scenes.length} scenes, ${allBeats.length} beats)`);
