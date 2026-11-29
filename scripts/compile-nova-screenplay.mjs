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
  "cross-arms": "arms-crossed"
};
const settingMap = {
  "office-kitchen": { setting: "kitchen", features: ["table", "shelf", "window"], description: "A compact office kitchen." },
  "office-hallway": { setting: "living-room", features: ["door", "shelf", "rug"], description: "A shared office lounge and corridor." },
  kitchen: { setting: "kitchen" },
  hallway: { setting: "living-room", features: ["door", "shelf"] }
};
const transitionMap = { opening: undefined, "motivated-location-change": "slide", "match-cut": "cut" };
const toAnchor = (ms) => ({ ms: Math.max(0, ms) });

function actionsFor(beat) {
  const actions = [];
  const p = beat.performance ?? {};
  for (const a of p.actions ?? []) {
    if (a.action === "walkTo") actions.push({ do: "walkTo", who: a.actor, mark: "center", speed: "walk", at: toAnchor(0) });
    else if (a.action === "look") actions.push({ do: "look", who: a.actor, to: a.target === "june" || a.target === "milo" ? a.target : { x: 0.5, y: 0.48 }, at: toAnchor(0) });
    else if (a.action === "expression") actions.push({ do: "expression", who: a.actor, expression: expressionMap[a.value] ?? "neutral", at: toAnchor(0) });
    else if (a.action === "turn") actions.push({ do: "turn", who: a.actor, at: toAnchor(0) });
    else if (a.action === "pickUp" || a.action === "take" || a.action === "offer" || a.action === "inspect" || a.action === "hand-back") {
      actions.push({ do: "hold", who: a.actor, prop: "cup", hand: "R", at: toAnchor(0) });
    } else if (a.action === "gesture") actions.push({ do: "pose", who: a.actor, pose: "hold-out", at: toAnchor(0) });
    else if (a.action === "cross-arms") actions.push({ do: "pose", who: a.actor, pose: "arms-crossed", at: toAnchor(0) });
    else if (a.action === "stop-short") actions.push({ do: "pose", who: a.actor, pose: "recoil", at: toAnchor(0) });
    else if (a.action === "raise") actions.push({ do: "pose", who: a.actor, pose: "hold-up", at: toAnchor(0) });
    else if (a.action === "freeze") actions.push({ do: "pose", who: a.actor, pose: "idle", at: toAnchor(0) });
  }
  const focusActor = ["milo", "june"].includes(beat.focus)
    ? beat.focus
    : (p.actions ?? []).find(a => ["milo", "june"].includes(a.actor))?.actor ?? beat.dialogue?.speaker;
  if (focusActor && p.pose && poseMap[p.pose] && !actions.some(a => a.do === "pose" && a.who === focusActor)) {
    actions.push({ do: "pose", who: focusActor, pose: poseMap[p.pose], at: toAnchor(0) });
  }
  if (focusActor && p.expression && expressionMap[p.expression] && !actions.some(a => a.do === "expression" && a.who === focusActor)) {
    actions.push({ do: "expression", who: focusActor, expression: expressionMap[p.expression], at: toAnchor(0) });
  }
  if (focusActor && p.gaze && ["milo", "june"].includes(p.gaze)) {
    actions.push({ do: "look", who: focusActor, to: p.gaze, at: toAnchor(0) });
  }
  return actions;
}

const allBeats = source.scenes.flatMap(s => s.beats);
const lastSpokenId = [...allBeats].reverse().find(b => b.dialogue?.text)?.id;
const doc = {
  schemaVersion: 2,
  meta: {
    title: source.episode.title,
    description: "NOVA-generated Persian short, compiled to the pinned StickStage screenplay format.",
    fps: source.episode.fps ?? 30,
    aspect: source.episode.aspectRatio ?? "9:16",
    language: source.episode.language ?? "fa",
    syntheticVoices: true
  },
  cast: source.cast.map((c, i) => ({
    id: c.id,
    character: i === 0 ? "milo" : "june",
    mark: i === 0 ? "left" : "right",
    expression: "neutral"
  })),
  overlay: { subtitles: false },
  timing: { leadInMs: 250, gapMs: 180, tailMs: 500 },
  speechMotion: "auto",
  style: "classic",
  coldOpen: "none",
  scenes: source.scenes.map((scene, index) => {
    const place = settingMap[scene.location] ?? settingMap.kitchen;
    return {
      id: scene.id,
      place: { ...place, time: "day", seed: source.episode.seed + index, look: "pastel" },
      cast: scene.cast.map((id, i) => ({ id, mark: i === 0 ? "left" : "right" })),
      transition: index === 0 ? undefined : { type: transitionMap[scene.transitionIn] ?? "fade", durationMs: 350 },
      beats: scene.beats.map(beat => ({
        id: beat.id,
        ...(beat.dialogue ? { speaker: beat.dialogue.speaker, line: beat.dialogue.text, delivery: beat.dialogue.delivery } : { silent: true, durationMs: beat.durationMs }),
        ...(beat.dialogue ? { holdAfterMs: Math.max(0, beat.durationMs - 1200) } : {}),
        ...(beat.dialogue ? { expression: expressionMap[beat.performance?.expression] ?? "neutral" } : {}),
        punchline: beat.id === lastSpokenId,
        actions: actionsFor(beat),
        sfx: []
      }))
    };
  })
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log(`Compiled NOVA screenplay to StickStage skit schema: ${out} (${doc.scenes.length} scenes, ${allBeats.length} beats)`);
