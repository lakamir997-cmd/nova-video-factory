import {readFileSync} from "node:fs";

const dynamic = readFileSync("src/episode/DynamicScenarioEpisode.tsx", "utf8");
const generic = readFileSync("src/episode/GenericSceneVisual.tsx", "utf8");

if (!dynamic.includes('from "./GenericSceneVisual"') || !dynamic.includes("<GenericSceneVisual")) {
  throw new Error("DynamicScenario must render through GenericSceneVisual.");
}
if (/import\s*\{\s*SceneVisual\s*\}/.test(dynamic)) {
  throw new Error("DynamicScenario must not import the exam-night SceneVisual.");
}
if (/examNightScenario|VisualDirectorEpisode/.test(generic)) {
  throw new Error("GenericSceneVisual must not depend on the exam-night demo.");
}
const legacyTopicTerms = ["شب امتحان", "برج مراقبت", "هواپیما", "فصل‌ها", "جزوه", "تمرین", "رادار"];
const leaked = legacyTopicTerms.filter(term => generic.includes(term));
if (leaked.length) {
  throw new Error("Topic-specific fixture content leaked into the generic renderer: " + leaked.join(", "));
}
console.log("Generic renderer isolation passed: DynamicScenario uses a topic-agnostic scene component.");
