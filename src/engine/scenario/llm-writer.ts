import type {ScenarioBrief, ScenarioDocument} from "./types";
import {validateScenario} from "./validate";
export interface ScenarioModelConfig { apiKey: string; baseUrl?: string; model: string; temperature?: number; }
const MAX_PROVIDER_RESPONSE_BYTES = 1024 * 1024;

/** Read a provider response with a hard byte limit before buffering it. */
async function readProviderResponseText(response: Response): Promise<string> {
  if (!response.body) {
    const text = await response.text();
    if (new TextEncoder().encode(text).byteLength > MAX_PROVIDER_RESPONSE_BYTES) {
      throw new Error("پاسخ سرویس مدل از سقف مجاز ۱ مگابایت بیشتر بود.");
    }
    return text;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let result = "";
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_PROVIDER_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error("پاسخ سرویس مدل از سقف مجاز ۱ مگابایت بیشتر بود.");
      }
      result += decoder.decode(value, {stream: true});
    }
    return result + decoder.decode();
  } finally {
    reader.releaseLock();
  }
}

/**
 * Parse standard JSON or Server-Sent Events from an OpenAI-compatible gateway.
 * SSE data lines are joined within each event; heartbeat/comment frames are ignored.
 */
export function parseScenarioModelResponseBody(raw: string): unknown {
  if (new TextEncoder().encode(raw).byteLength > MAX_PROVIDER_RESPONSE_BYTES) {
    throw new Error("پاسخ سرویس مدل از سقف مجاز ۱ مگابایت بیشتر بود.");
  }
  const trimmed = raw.trim().replace(/^\uFEFF/, "");
  try {
    return JSON.parse(trimmed);
  } catch {
    // Fall through to SSE parsing.
  }

  const events: unknown[] = [];
  let dataLines: string[] = [];
  let doneSeen = false;
  const parseEvent = () => {
    if (!dataLines.length) return;
    const data = dataLines.join("\n");
    dataLines = [];
    if (doneSeen) throw new Error("جریان SSE پس از نشانگر پایان، دادهٔ اضافی داشت.");
    if (data === "[DONE]") {
      doneSeen = true;
      return;
    }
    try {
      events.push(JSON.parse(data));
    } catch {
      throw new Error("جریان SSE شامل رویداد JSON نامعتبر بود.");
    }
  };

  // SSE permits CRLF, LF, and bare CR. A single final line ending only
  // terminates the preceding line; it is not itself the blank dispatch line.
  const normalizedBody = raw.replace(/^\uFEFF/, "");
  const lines = normalizedBody.split(/\r\n|\n|\r/);
  if (/[\r\n]$/.test(normalizedBody)) lines.pop();
  for (const line of lines) {
    if (line === "") {
      parseEvent();
      continue;
    }
    if (line.startsWith(":")) continue;
    const separator = line.indexOf(":");
    const field = separator < 0 ? line : line.slice(0, separator);
    if (field !== "data") continue;
    if (doneSeen) throw new Error("جریان SSE پس از نشانگر پایان، دادهٔ اضافی داشت.");
    let value = separator < 0 ? "" : line.slice(separator + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    dataLines.push(value);
  }
  // An event is dispatched only by a blank line; an unterminated final event
  // is intentionally not accepted as a completed SSE event.
  if (!doneSeen) {
    throw new Error("جریان SSE پیش از نشانگر پایان [DONE] قطع شد.");
  }

  if (events.length === 0) {
    throw new Error("پاسخ سرویس مدل نه JSON معتبر بود و نه جریان SSE قابل‌خواندن؛ متن پاسخ برای جلوگیری از افشای داده در گزارش‌ها ثبت نشد.");
  }

  const chunks: string[] = [];
  let completeMessage: unknown;
  for (const event of events) {
    if (!event || typeof event !== "object") continue;
    const choices = (event as {choices?: Array<{delta?: {content?: unknown}; message?: {content?: unknown}}>} ).choices;
    const choice = choices?.[0];
    const delta = choice?.delta?.content;
    const message = choice?.message?.content;
    if (typeof delta === "string") chunks.push(delta);
    else if (message !== undefined) completeMessage = message;
  }
  if (chunks.length) return {choices: [{message: {content: chunks.join("")}}]};
  if (completeMessage !== undefined) return {choices: [{message: {content: completeMessage}}]};
  throw new Error("جریان SSE سرویس مدل دریافت شد، اما هیچ محتوای سناریویی در آن نبود.");
}

const PROVIDER_REQUEST_TIMEOUT_MS = 120_000;
const PROVIDER_NETWORK_RETRY_DELAY_MS = 65_000;

/** Make provider connectivity failures bounded, diagnosable, and safely retryable. */
export async function fetchProviderResponse(
  endpoint: string,
  init: RequestInit,
  options: {
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
    retryDelayMs?: number;
    sleep?: (milliseconds: number) => Promise<void>;
  } = {},
): Promise<Response> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? PROVIDER_REQUEST_TIMEOUT_MS;
  const retryDelayMs = options.retryDelayMs ?? PROVIDER_NETWORK_RETRY_DELAY_MS;
  const sleep = options.sleep ?? ((milliseconds: number) => new Promise<void>(resolve => setTimeout(resolve, milliseconds)));
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("Provider request timed out")), timeoutMs);
    try {
      return await fetchImpl(endpoint, {...init, signal: controller.signal});
    } catch (error) {
      const cause = error && typeof error === "object" && "cause" in error
        ? (error as {cause?: {code?: unknown}}).cause
        : undefined;
      const code = typeof cause?.code === "string" ? cause.code : undefined;
      const isNetworkFailure = error instanceof TypeError &&
        (error.message === "fetch failed" || ["ECONNRESET", "ECONNREFUSED", "EHOSTUNREACH", "ENETUNREACH", "EAI_AGAIN", "ENOTFOUND", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT"].includes(code ?? ""));
      if (attempt === 0 && isNetworkFailure) {
        console.warn("Scenario provider connection failed; retrying once after the free-provider rate-limit window.", code ?? "NETWORK_ERROR");
        await sleep(retryDelayMs);
        continue;
      }
      if (controller.signal.aborted) {
        throw new Error("اتصال به سرویس سناریونویس پس از " + Math.round(timeoutMs / 1000) + " ثانیه متوقف شد (timeout).");
      }
      throw new Error("اتصال به سرویس سناریونویس ناموفق بود" + (code ? " (" + code + ")" : " (network error)") + ". آدرس سرویس و دسترسی شبکه را بررسی کنید.");
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("اتصال به سرویس سناریونویس پس از تلاش مجدد برقرار نشد.");
}

function extractJson(content: string): unknown {
  const trimmed = content.trim().replace(/^\uFEFF/, "");
  const unfenced = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = unfenced.indexOf("{"); const end = unfenced.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("مدل خروجی JSON معتبر برنگرداند.");
  return JSON.parse(unfenced.slice(start, end + 1));
}
function assertScenarioShape(value: unknown): ScenarioDocument {
  if (!value || typeof value !== "object") throw new Error("ساختار سناریو نامعتبر است.");
  const doc = value as ScenarioDocument;
  if (doc.schemaVersion !== 1 || !Array.isArray(doc.beats) || !doc.voice || !Array.isArray(doc.editorialNotes) || !Array.isArray(doc.factualGuardrails)) {
    throw new Error("ساختار خروجی مدل با قرارداد سناریوی NOVA سازگار نیست.");
  }
  return doc;
}
export async function generateScenarioWithLLM(brief: ScenarioBrief, config: ScenarioModelConfig): Promise<ScenarioDocument> {
  if (!config.apiKey) throw new Error("کلید مدل زبانی تنظیم نشده است.");
  if (!config.model) throw new Error("شناسه مدل زبانی تنظیم نشده است.");
  const endpoint = (config.baseUrl ?? "https://api.openai.com/v1").replace(/\/$/, "") + "/chat/completions";
  const system = [
    "You are NOVA, a senior creative director and Persian-Iranian short-form motion-graphics scriptwriter.",
    "Return ONLY one valid JSON object matching ScenarioDocument schemaVersion 1. No markdown.",
    "Write audience-facing text in natural contemporary Iranian Persian (fa-IR), never Dari/Afghan phrasing or literal translated Persian.",
    "Avoid generic filler, repeated hooks, empty motivational claims, template-like card scenes, and lists disguised as storytelling.",
    "Every beat needs a specific visual idea, tangible metaphor, subject action, camera movement, motivated transition and sound cue.",
    "Mix at least three relevant visual styles across the whole video; style changes must be motivated and art direction coherent.",
    "Narration must sound spoken by a native Iranian presenter: short natural sentences, varied rhythm, no stiff bookish language.",
    "Never invent statistics, research, quotes, or facts. Use only supplied keyPoints/sourceFacts; flag missing evidence for review.",
    "Copy brief.topic exactly into document.topic and brief.audience exactly into document.audience; do not rename, broaden, or substitute either field.",
    "Create a concise title that clearly relates to the requested topic or one of its supplied key points; do not reuse any previous production title, metaphor, prop, label, or scene idea.",
    "Cover EVERY supplied keyPoint across the six beats. Each beat must be recognizably about the requested topic or a supplied key point; do not fill scenes with unrelated generic advice.",
    "Every beat must have 1 to 3 short Persian onScreenText lines, each no longer than 45 characters. Keep them concise and directly relevant to that beat.",
    "Before returning JSON, check audience, title, narration, visualConcept, subjectAction and onScreenText against the brief; remove any unrelated material.",
    "Use exactly six roles in order: hook, problem, insight, demonstration, takeaway, cta. Times contiguous and sum exactly to duration.",
    "No background music by default. Specify restrained sound effects tied to visible actions.",
    "Document keys: schemaVersion,title,topic,format,audience,objective,durationSeconds,creativePremise,voice,beats,editorialNotes,factualGuardrails.",
    "Beat keys: id,role,startSecond,durationSeconds,purpose,narration,visualConcept,subjectAction,camera,visualStyles,transitionOut,soundDesign,onScreenText.",
    "Voice: language fa-IR, accent iranian-persian, delivery conversational|energetic|calm|serious, pace measured|natural|brisk, notes array.",
    "Allowed styles: kinetic-type, flat-illustration, ui-motion, isometric-infographic, paper-cutout, cinematic-metaphor, geometric-motion."
  ].join("\n");
  const user = {task:"Create an original production-ready motion-graphics scenario. Think of a surprising visual premise before writing; avoid generic advice.",brief,outputConstraints:{schemaVersion:1,durationSeconds:Math.max(20,Math.min(90,Math.round(brief.durationSeconds??45))),requiredBeatRoles:["hook","problem","insight","demonstration","takeaway","cta"],exactTopic:brief.topic,exactAudience:brief.audience,allKeyPointsMustBeCovered:true,onScreenText:{minLinesPerBeat:1,maxLinesPerBeat:3,maxCharactersPerLine:45},audienceLanguage:"natural Iranian Persian",factsPolicy:"No unsupported factual claims"}};
  const response = await fetchProviderResponse(endpoint,{method:"POST",headers:{"Authorization":"Bearer "+config.apiKey,"Content-Type":"application/json"},body:JSON.stringify({model:config.model,temperature:config.temperature??0.85,response_format:{type:"json_object"},messages:[{role:"system",content:system},{role:"user",content:JSON.stringify(user)}]})});
  if (!response.ok) {
    await readProviderResponseText(response);
    throw new Error("درخواست مدل سناریونویس ناموفق بود ("+response.status+"). متن پاسخ برای جلوگیری از افشای داده در گزارش‌ها ثبت نشد.");
  }
  const rawResponse = await readProviderResponseText(response);
  const payload = parseScenarioModelResponseBody(rawResponse) as {choices?:Array<{message?:{content?:string|null}}>} ;
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("مدل متن سناریو را برنگرداند.");
  const scenario = assertScenarioShape(extractJson(content));
  const errors = validateScenario(scenario);
  if (errors.length) throw new Error("سناریوی تولیدشده از کنترل کیفیت عبور نکرد: "+errors.join(" | "));
  return scenario;
}
