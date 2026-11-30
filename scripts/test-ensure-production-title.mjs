import assert from "node:assert/strict";
import {ensureProductionTitle} from "./ensure-production-title.mjs";

{
  const brief = {topic: "انسانیت", keyPoints: []};
  const scenario = {title: "چراغی در تاریکی"};
  const result = ensureProductionTitle(brief, scenario);
  assert.equal(result.changed, true);
  assert.equal(scenario.title, "انسانیت | چراغی در تاریکی");
  assert.ok(scenario.title.length <= 90);
}
{
  const brief = {topic: "هوش مصنوعی", keyPoints: ["یادگیری ماشین"]};
  const scenario = {title: "یادگیری ماشین در زندگی روزمره"};
  const result = ensureProductionTitle(brief, scenario);
  assert.equal(result.changed, false);
  assert.equal(scenario.title, "یادگیری ماشین در زندگی روزمره");
}
{
  const brief = {topic: "آموزش", keyPoints: ["مدیریت زمان"]};
  const scenario = {title: "مدیریت زمان در امتحان"};
  assert.equal(ensureProductionTitle(brief, scenario).changed, false);
}
{
  const brief = {topic: "انسانیت", keyPoints: []};
  const scenario = {title: "A".repeat(120)};
  const result = ensureProductionTitle(brief, scenario);
  assert.equal(result.changed, true);
  assert.ok(result.title.length <= 90);
  assert.ok(result.title.startsWith("انسانیت | "));
}
{
  assert.throws(
    () => ensureProductionTitle({topic: "برای و با"}, {title: "عنوان"}),
    /no usable topic/
  );
}
console.log("Production title alignment tests passed (5 cases).");
