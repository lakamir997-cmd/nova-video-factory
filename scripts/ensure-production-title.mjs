import {readFile, writeFile} from "node:fs/promises";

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
const tokens = (value) => [...new Set(normalize(value).split(" ").filter(token => token.length >= 3 && !stopWords.has(token)))];

export function ensureProductionTitle(brief, scenario) {
  const title = String(scenario?.title ?? "").trim();
  if (!title) throw new Error("Scenario title is empty.");
  const anchors = [...new Set([
    ...tokens(brief?.topic),
    ...(Array.isArray(brief?.keyPoints) ? brief.keyPoints.flatMap(tokens) : [])
  ])];
  if (!anchors.length) throw new Error("Cannot align title: brief has no usable topic or key-point terms.");
  if (anchors.some(anchor => normalize(title).includes(anchor))) return {title, changed: false};

  const topicLabel = String(brief.topic ?? "").trim();
  if (!topicLabel) throw new Error("Cannot align title: requested topic is empty.");
  const prefix = topicLabel + " | ";
  const maxTitleLength = 90;
  const remaining = maxTitleLength - prefix.length;
  if (remaining < 1) throw new Error("Requested topic is too long to create a valid production title.");
  const conciseOriginal = title.slice(0, remaining).trimEnd();
  const alignedTitle = prefix + conciseOriginal;
  scenario.title = alignedTitle;
  return {title: alignedTitle, changed: true};
}

async function main() {
  const [briefPath, scenarioPath] = process.argv.slice(2);
  if (!briefPath || !scenarioPath) {
    throw new Error("Usage: node scripts/ensure-production-title.mjs <brief.json> <scenario.json>");
  }
  const brief = JSON.parse(await readFile(briefPath, "utf8"));
  const scenario = JSON.parse(await readFile(scenarioPath, "utf8"));
  const result = ensureProductionTitle(brief, scenario);
  if (result.changed) {
    await writeFile(scenarioPath, JSON.stringify(scenario, null, 2) + "\n", "utf8");
    console.log("Aligned generated title with the exact requested topic; no additional model request was made.");
  } else {
    console.log("Generated title already contains a requested topic/key-point anchor.");
  }
}

const invokedPath = process.argv[1] ? new URL("file://" + process.argv[1]).href : "";
if (invokedPath === import.meta.url) {
  main().catch(error => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
