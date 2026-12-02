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
  "data: [DONE]",
  "",
  ""
].join("\n");
const parsed = parseScenarioModelResponseBody(sse) as {choices:[{message:{content:string}}]};
assert.equal(parsed.choices[0].message.content, '{"title":"جزیره گرمایی شهری"}');

const multilineEvent = [
  'data: {"choices":[',
  'data: {"delta":{"content":"قطعه"}}]}',
  "",
  "data: [DONE]",
  "",
  ""
].join("\n");
const multilineParsed = parseScenarioModelResponseBody(multilineEvent) as {choices:[{message:{content:string}}]};
assert.equal(multilineParsed.choices[0].message.content, "قطعه");

assert.throws(
  () => parseScenarioModelResponseBody(": .\n\n: .\n"),
  /پیش از نشانگر پایان \[DONE\]/
);
const withDone = (body: string, separator: string) =>
  body + separator + separator + "data: [DONE]" + separator + separator;
const crlfBody = "data: " + JSON.stringify({choices:[{delta:{content:"CRLF"}}]});
const crBody = "data: " + JSON.stringify({choices:[{delta:{content:"CR"}}]});
assert.equal((parseScenarioModelResponseBody(withDone(crlfBody, "\r\n")) as any).choices[0].message.content, "CRLF");
assert.equal((parseScenarioModelResponseBody(withDone(crBody, "\r")) as any).choices[0].message.content, "CR");
assert.throws(
  () => parseScenarioModelResponseBody("data: {not-json}\n\ndata: [DONE]\n\n"),
  /رویداد JSON نامعتبر/
);
assert.throws(
  () => parseScenarioModelResponseBody("data: [DONE]\n"),
  /پیش از نشانگر پایان \[DONE\]/
);
assert.throws(
  () => parseScenarioModelResponseBody("data: " + JSON.stringify(firstEvent) + "\n\n"),
  /پیش از نشانگر پایان \[DONE\]/
);
assert.throws(
  () => parseScenarioModelResponseBody(
    "data: " + JSON.stringify(firstEvent) + "\n\ndata: [DONE]\n\ndata: " + JSON.stringify(secondEvent) + "\n\n"
  ),
  /پس از نشانگر پایان/
);

assert.throws(
  () => parseScenarioModelResponseBody("x".repeat(1024 * 1024 + 1)),
  /سقف مجاز/
);
console.log("Scenario model response parser tests passed (JSON, LF/CRLF/CR, multiline data, heartbeat, malformed/incomplete/after-DONE and size limit).");


import {fetchProviderResponse} from "../src/engine/scenario/llm-writer";

const networkError = new TypeError("fetch failed");
Object.defineProperty(networkError, "cause", {value: {code: "ECONNRESET"}});
let attempts = 0;
let waited = 0;
const retriedResponse = await fetchProviderResponse("https://provider.invalid/chat/completions", {method: "POST"}, {
  fetchImpl: async (_input, init) => {
    attempts++;
    assert.ok(init?.signal);
    if (attempts === 1) throw networkError;
    return new Response('{"choices":[{"message":{"content":"ok"}}]}', {status: 200});
  },
  retryDelayMs: 65_000,
  sleep: async milliseconds => { waited = milliseconds; },
});
assert.equal(retriedResponse.status, 200);
assert.equal(attempts, 2);
assert.equal(waited, 65_000);

let noRetryAttempts = 0;
await assert.rejects(
  () => fetchProviderResponse("https://provider.invalid/chat/completions", {method: "POST"}, {
    fetchImpl: async () => { noRetryAttempts++; throw new Error("programming error"); },
    sleep: async () => { throw new Error("unexpected retry"); },
  }),
  /اتصال به سرویس سناریونویس ناموفق بود/,
);
assert.equal(noRetryAttempts, 1);
console.log("Scenario provider network retry and safe error diagnostics tests passed.");
