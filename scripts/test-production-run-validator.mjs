import assert from "node:assert/strict";
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import {spawnSync} from "node:child_process";

const root = mkdtempSync(join(tmpdir(), "nova-run-validator-"));
const validator = resolve("scripts/validate-production-run.mjs");
const brief = {
  topic: "آموزش مدیریت زمان گوشی",
  audience: "نوجوانان و جوانان فارسی‌زبان",
  keyPoints: ["خاموش کردن اعلان‌های غیرضروری"]
};
const scenario = {
  title: "مدیریت زمان با گوشی",
  topic: brief.topic,
  audience: brief.audience,
  beats: [{
    narration: "برای مدیریت زمان گوشی، اعلان‌های غیرضروری را خاموش کن.",
    visualConcept: "نمایش گوشی و زمان‌بندی",
    subjectAction: "خاموش کردن اعلان‌ها",
    purpose: "مدیریت بهتر زمان",
    onScreenText: ["مدیریت زمان"],
    soundDesign: "کلیک",
    camera: "نمای نزدیک"
  }]
};
const briefPath = join(root, "brief.json");
const scenarioPath = join(root, "scenario.json");
const run = () => spawnSync(process.execPath, [validator, briefPath, scenarioPath], {encoding: "utf8"});

try {
  writeFileSync(briefPath, JSON.stringify(brief));
  writeFileSync(scenarioPath, JSON.stringify(scenario));
  const valid = run();
  assert.equal(valid.status, 0, valid.stderr || valid.stdout);
  assert.match(valid.stdout, /"status": "passed"/);

  writeFileSync(scenarioPath, JSON.stringify({...scenario, audience: "مخاطب عمومی"}));
  const wrongAudience = run();
  assert.notEqual(wrongAudience.status, 0);
  assert.match(wrongAudience.stderr, /Audience mismatch/);

  writeFileSync(scenarioPath, JSON.stringify({...scenario, topic: "روش درست درس خواندن در شب امتحان"}));
  const wrongTopic = run();
  assert.notEqual(wrongTopic.status, 0);
  assert.match(wrongTopic.stderr, /Topic isolation failed/);

  const offTopic = {...scenario, beats: [{...scenario.beats[0], narration: "یک داستان عمومی درباره موفقیت.", visualConcept: "یک منظره", subjectAction: "راه رفتن", purpose: "سرگرمی", onScreenText: [], soundDesign: "باد", camera: "ثابت"}]};
  writeFileSync(scenarioPath, JSON.stringify(offTopic));
  const missingAnchors = run();
  assert.notEqual(missingAnchors.status, 0);
  assert.match(missingAnchors.stderr, /Topic relevance failed/);

  writeFileSync(scenarioPath, JSON.stringify({...scenario, beats: [{...scenario.beats[0], narration: "مدیریت زمان گوشی مهم است.", visualConcept: "مدیریت زمان", subjectAction: "گوشی", purpose: "مدیریت", onScreenText: [], soundDesign: "کلیک", camera: "ثابت"}]}));
  const missingKeyPoint = run();
  assert.notEqual(missingKeyPoint.status, 0);
  assert.match(missingKeyPoint.stderr, /Key-point relevance failed/);

  writeFileSync(scenarioPath, JSON.stringify({...scenario, beats: [{...scenario.beats[0], onScreenText: ["این متن روی تصویر بیش از اندازه طولانی است و باید رد شود چون از حد مجاز عبور کرده است"]}]}));
  const longText = run();
  assert.notEqual(longText.status, 0);
  assert.match(longText.stderr, /On-screen text must contain/);

  console.log("Production-run validator tests passed: valid input accepted; topic drift, audience mismatch, missing topic anchors, missing key-point coverage and oversized on-screen text rejected.");
} finally {
  rmSync(root, {recursive: true, force: true});
}
