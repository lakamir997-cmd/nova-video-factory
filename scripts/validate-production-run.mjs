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

const stopWords = new Set([
  "برای", "درباره", "استفاده", "بیش", "ترین", "شود", "شده", "های", "هایش",
  "این", "آن", "یک", "با", "از", "به", "در", "را", "و", "یا", "که", "تا",
  "می", "کنند", "کردن", "کرد", "هم", "هر", "روی", "خود", "چطور", "چگونه",
  "باید", "میشه", "می‌شود", "است", "هست", "بود", "باشد", "اما", "اگر"
]);
const tokens = (value) => [...new Set(normalize(value).split(" ").filter(t => t.length >= 3 && !stopWords.has(t)))];

const expectedTopic = normalize(brief.topic);
const actualTopic = normalize(scenario.topic);
if (!expectedTopic || actualTopic !== expectedTopic) {
  throw new Error(
    `Topic isolation failed: requested "${brief.topic}", generated "${scenario.topic}". Refusing to render.`
  );
}

if (brief.audience && normalize(scenario.audience) !== normalize(brief.audience)) {
  throw new Error(
    `Audience mismatch: requested "${brief.audience}", generated "${scenario.audience}". Refusing to render.`
  );
}
if (!normalize(scenario.title)) throw new Error("Scenario title is empty.");
if (normalize(scenario.title).length > 90) throw new Error("Scenario title is too long.");

const topicTokens = tokens(brief.topic);
const keyPoints = Array.isArray(brief.keyPoints) ? brief.keyPoints : [];
const keyPointTokens = keyPoints.map(point => tokens(point));
const allAnchors = [...new Set([...topicTokens, ...keyPointTokens.flat()])];
const beats = Array.isArray(scenario.beats) ? scenario.beats : [];
if (!beats.length) throw new Error("Scenario contains no beats.");

const beatTexts = beats.map(beat => normalize([
  beat.narration, beat.visualConcept, beat.subjectAction, beat.purpose,
  beat.onScreenText, beat.soundDesign, beat.camera
].flat().join(" ")));
const allBeatText = beatTexts.join(" ");
const matchedTopicTokens = topicTokens.filter(token => allBeatText.includes(token));
const requiredTopicMatches = Math.min(2, topicTokens.length);
if (matchedTopicTokens.length < requiredTopicMatches) {
  throw new Error(
    `Topic relevance failed: only ${matchedTopicTokens.length}/${requiredTopicMatches} topic anchors found in scene content (${matchedTopicTokens.join(", ")}).`
  );
}

const titleText = normalize(scenario.title);
if (!allAnchors.some(token => titleText.includes(token))) {
  throw new Error("Scenario title is not recognizably connected to the requested topic or key points.");
}

const keyPointCoverage = keyPoints.map((point, index) => {
  const pointTokens = keyPointTokens[index];
  const matched = pointTokens.filter(token => allBeatText.includes(token));
  const required = Math.min(2, pointTokens.length);
  return {index: index + 1, matched, required, passed: pointTokens.length === 0 || matched.length >= required};
});
const missingKeyPoints = keyPointCoverage.filter(item => !item.passed);
if (missingKeyPoints.length) {
  throw new Error(
    "Key-point coverage failed for item(s): " +
    missingKeyPoints.map(item => `${item.index} (matched ${item.matched.length}/${item.required})`).join(", ")
  );
}

// Topic words are checked at scenario level, not mechanically in every beat.
// Abstract themes (e.g. humanity, hope, trust) are often expressed through
// concrete examples and consequences rather than repeating the topic word.
const incompleteBeats = beats.map((beat, index) => {
  const missing = [];
  if (!normalize(beat.narration)) missing.push("narration");
  if (!normalize(beat.visualConcept)) missing.push("visualConcept");
  if (!normalize(beat.subjectAction)) missing.push("subjectAction");
  if (!normalize(beat.purpose)) missing.push("purpose");
  return missing.length ? {index: index + 1, missing} : null;
}).filter(Boolean);
if (incompleteBeats.length) {
  throw new Error(
    "Beat content is incomplete: " +
    incompleteBeats.map(item => `${item.index} (${item.missing.join(", ")})`).join("; ")
  );
}

const invalidTextBeats = beats.map((beat, index) => {
  const lines = Array.isArray(beat.onScreenText) ? beat.onScreenText : [];
  const invalid = lines.length < 1 || lines.length > 3 || lines.some(line => normalize(line).length === 0 || normalize(line).length > 45);
  return invalid ? index + 1 : null;
}).filter(index => index !== null);
if (invalidTextBeats.length) {
  throw new Error("On-screen text must contain 1–3 non-empty lines (maximum 45 characters each) in every beat. Invalid beat(s): " + invalidTextBeats.join(", "));
}

console.log(JSON.stringify({
  status: "passed",
  requestedTopic: brief.topic,
  generatedTopic: scenario.topic,
  requestedAudience: brief.audience ?? null,
  matchedTopicTokens,
  keyPointCoverage,
  sceneCount: beats.length
}, null, 2));
