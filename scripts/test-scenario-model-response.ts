import assert from "node:assert/strict";
import {parseScenarioModelResponseBody} from "../src/engine/scenario/llm-writer";

const normal = {choices:[{message:{content:'{"title":"آب‌وهوای شهر"}'}}]};
assert.deepEqual(parseScenarioModelResponseBody(JSON.stringify(normal)), normal);

const firstEvent = {choices:[{delta:{content:'{"title":"جزیره '}}]};
const secondEvent = {choices:[{delta:{content:'گرمایی شهری"}'}}]};
const sse = [
  ": .",
  "",
  "data: " + JSON.stringify(firstEvent),
  "",
  ": .",
  "data: " + JSON.stringify(secondEvent),
  "",
  "data: [DONE]"
].join("\n");
const parsed = parseScenarioModelResponseBody(sse) as {choices:[{message:{content:string}}]};
assert.equal(parsed.choices[0].message.content, '{"title":"جزیره گرمایی شهری"}');

const multilineEvent = [
  'data: {"choices":[',
  'data: {"delta":{"content":"قطعه"}}]}',
  "",
  "data: [DONE]"
].join("\n");
const multilineParsed = parseScenarioModelResponseBody(multilineEvent) as {choices:[{message:{content:string}}]};
assert.equal(multilineParsed.choices[0].message.content, "قطعه");

assert.throws(
  () => parseScenarioModelResponseBody(": .\n\n: .\n"),
  /نه JSON معتبر بود و نه جریان SSE/
);
assert.throws(
  () => parseScenarioModelResponseBody("x".repeat(1024 * 1024 + 1)),
  /سقف مجاز/
);
console.log("Scenario model response parser tests passed (JSON, SSE chunks, multiline data, heartbeat-only and size limit).");
