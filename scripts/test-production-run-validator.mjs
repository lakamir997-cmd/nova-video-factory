import assert from "node:assert/strict";
import {mkdtempSync, rmSync, writeFileSync} from "node:fs";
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
  assert.match(missingKeyPoint.stderr, /Key-point coverage failed/);

  writeFileSync(scenarioPath, JSON.stringify({...scenario, beats: [{...scenario.beats[0], onScreenText: ["این متن روی تصویر بیش از اندازه طولانی است و باید رد شود چون از حد مجاز عبور کرده است"]}]}));
  const longText = run();
  assert.notEqual(longText.status, 0);
  assert.match(longText.stderr, /On-screen text must contain/);

  const abstractBrief = {topic: "انسانیت", audience: "مخاطب عمومی فارسی‌زبان", keyPoints: []};
  const abstractBeats = [
    ["انسانیت را در لحظه بحران با کمک به فرد آسیب‌دیده نشان می‌دهیم.", "نمای دست یاری‌رسان", "کمک به فرد آسیب‌دیده", "تبدیل همدلی به عمل"],
    ["گوش دادن بدون قضاوت، اعتماد می‌سازد.", "دو نفر در گفت‌وگو", "گوش دادن فعال", "ایجاد احساس امنیت"],
    ["تقسیم منابع، فشار را از دوش دیگران کم می‌کند.", "تقسیم آب و غذا", "تقسیم منابع", "پاسخ به نیاز واقعی"],
    ["بی‌تفاوتی می‌تواند رنج را طولانی‌تر کند.", "زنجیره‌ای از افراد بی‌تفاوت", "عبور از کنار درخواست کمک", "نمایش پیامد بی‌تفاوتی"],
    ["یک رفتار کوچک می‌تواند امید ایجاد کند.", "روشن شدن چراغ‌ها در یک جمع", "انجام یک کار داوطلبانه", "تقویت امید جمعی"],
    ["جامعه با مسئولیت‌پذیری اعضایش قوی‌تر می‌شود.", "شبکه‌ای از افراد همکار", "همکاری برای حل مسئله", "جمع‌بندی مسئولیت مشترک"]
  ].map(([narration, visualConcept, subjectAction, purpose]) => ({
    narration, visualConcept, subjectAction, purpose, onScreenText: ["یک رفتار انسانی"], soundDesign: "صدای محیط", camera: "حرکت آرام"
  }));
  writeFileSync(briefPath, JSON.stringify(abstractBrief));
  writeFileSync(scenarioPath, JSON.stringify({
    title: "انسانیت در رفتارهای روزمره",
    topic: "انسانیت",
    audience: abstractBrief.audience,
    beats: abstractBeats
  }));
  const abstractTopic = run();
  assert.equal(abstractTopic.status, 0, abstractTopic.stderr || abstractTopic.stdout);
  assert.match(abstractTopic.stdout, /"sceneCount": 6/);

  const incomplete = {...scenario, beats: [{...scenario.beats[0], purpose: ""}]};
  writeFileSync(briefPath, JSON.stringify(brief));
  writeFileSync(scenarioPath, JSON.stringify(incomplete));
  const missingPurpose = run();
  assert.notEqual(missingPurpose.status, 0);
  assert.match(missingPurpose.stderr, /Beat content is incomplete/);

  console.log("Production-run validator tests passed: topic/audience isolation, aggregate topic relevance, key-point coverage, abstract-topic beat coverage, required beat fields and on-screen text limits.");
} finally {
  rmSync(root, {recursive: true, force: true});
}
