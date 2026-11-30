import {readFile} from "node:fs/promises";

const [briefPath, scenarioPath] = process.argv.slice(2);
if (!briefPath || !scenarioPath) {
  throw new Error("Usage: node scripts/validate-production-run.mjs <brief.json> <scenario.json>");
}
const brief = JSON.parse(await readFile(briefPath, "utf8"));
const scenario = JSON.parse(await readFile(scenarioPath, "utf8"));

const normalize = (value) => String(value ?? "")
  .normalize("NFKC")
  .replace(/[يى]/g, "ی")
  .replace(/ك/g, "ک")
  .replace(/[\u064B-\u065F\u0670]/g, "")
  .replace(/[\u200c\u200f\u202a-\u202e]/g, " ")
  .replace(/[^\p{L}\p{N}\s]/gu, " ")
  .replace(/\s+/g, " ")
  .trim()
  .toLowerCase();

const expectedTopic = normalize(brief.topic);
const actualTopic = normalize(scenario.topic);
if (!expectedTopic || actualTopic !== expectedTopic) {
  throw new Error(
    `Topic isolation failed: requested "${brief.topic}", generated "${scenario.topic}". Refusing to render.`
  );
}

const stopWords = new Set([
  "برای", "درباره", "استفاده", "بیش", "ترین", "شود", "شده", "های", "هایش",
  "این", "آن", "یک", "با", "از", "به", "در", "را", "و", "یا", "که", "تا",
  "می", "کنند", "کردن", "کرد", "هم", "هر", "روی", "خود", "چطور", "چگونه"
]);
const topicTokens = [...new Set(normalize(brief.topic).split(" ").filter(t => t.length >= 3 && !stopWords.has(t)))];
const beats = Array.isArray(scenario.beats) ? scenario.beats : [];
const beatText = normalize(beats.map(beat => [
  beat.narration, beat.visualConcept, beat.subjectAction, beat.purpose,
  beat.onScreenText, beat.soundDesign, beat.camera
].flat().join(" ")).join(" "));
const matchedTopicTokens = topicTokens.filter(token => beatText.includes(token));
const requiredMatches = Math.min(2, topicTokens.length);
if (matchedTopicTokens.length < requiredMatches) {
  throw new Error(
    `Topic relevance failed: only ${matchedTopicTokens.length}/${requiredMatches} topic anchors found in scene content (${matchedTopicTokens.join(", ")}).`
  );
}

const keyPoints = Array.isArray(brief.keyPoints) ? brief.keyPoints : [];
if (keyPoints.length) {
  const keyPointTokens = [...new Set(normalize(keyPoints.join(" ")).split(" ").filter(t => t.length >= 4 && !stopWords.has(t)))];
  const matchedKeyPointTokens = keyPointTokens.filter(token => beatText.includes(token));
  if (matchedKeyPointTokens.length === 0) {
    throw new Error("Key-point relevance failed: scene content does not reuse any meaningful term from the supplied key points.");
  }
}

console.log(JSON.stringify({
  status: "passed",
  requestedTopic: brief.topic,
  generatedTopic: scenario.topic,
  matchedTopicTokens,
  keyPointCount: keyPoints.length,
  sceneCount: beats.length
}, null, 2));
