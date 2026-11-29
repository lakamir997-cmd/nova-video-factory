import assert from "node:assert/strict";
import {buildAlignedNarrationTimeline, buildNarrationTimeline, getActiveNarrationSegment} from "../src/engine/narration-sync/timeline";

const timeline = buildNarrationTimeline("اولویت با فصل مهم است. اما همه‌چیز را حفظ نکن، فقط نکته‌ها را مرور کن.", 12);
assert.equal(timeline.segments.length, 3, "Persian sentence punctuation should split narration into phrases");
assert.equal(timeline.segments[0].startSeconds, 0, "Timeline should start at zero");
assert.equal(timeline.segments.at(-1)?.endSeconds, 12, "Timeline should end at the requested duration");
assert.ok(timeline.segments.every((segment, index) => segment.endSeconds > segment.startSeconds && (index === 0 || segment.startSeconds === timeline.segments[index - 1].endSeconds)), "Segments should be positive and contiguous");
assert.equal(getActiveNarrationSegment(timeline, 0)?.index, 0, "First phrase should be active at the start");
assert.equal(getActiveNarrationSegment(timeline, 99)?.index, 2, "Time beyond the end should resolve to the final phrase");
assert.equal(buildNarrationTimeline("   ", 8).segments.length, 0, "Empty narration should return no segments");

const source = "اولویت با فصل مهم است. اما همه‌چیز را حفظ نکن، فقط نکته‌ها را مرور کن.";
const tokens = source.replace(/(?<=[.!?؟؛،])\\s+/gu, " ").split(/\\s+/u);
const aligned = tokens.map((text, index) => ({text, startSeconds:index * 0.2, endSeconds:index * 0.2 + 0.18}));
const precise = buildAlignedNarrationTimeline(source, 12, aligned);
assert.ok(precise, "Complete word alignment should produce a precise phrase timeline");
assert.equal(precise?.segments.length, 3, "Aligned words should be grouped into the original narration phrases");
assert.equal(precise?.segments[0].startSeconds, 0, "Aligned phrase should start at its first word timestamp");
assert.notEqual(precise?.segments[1].startSeconds, timeline.segments[1].startSeconds, "Precise phrase timing should differ from script-weight estimates when the supplied audio timestamps differ");
const firstPhrase = source.split(/(?<=[.!?؟؛،])\\s+/u)[0];
const firstPhraseWordCount = firstPhrase.split(/\\s+/u).filter(Boolean).length;
assert.ok(Math.abs((precise?.segments[1].startSeconds ?? 0) - (aligned[firstPhraseWordCount]?.startSeconds ?? 0)) < 0.001, "Second phrase should start at the timestamp of its first aligned word");
assert.equal(buildAlignedNarrationTimeline(source, 12, aligned.slice(0, 2)), undefined, "Incomplete word alignment should fall back instead of inventing timestamps");
assert.equal(buildAlignedNarrationTimeline(source, 12, [{text:"خراب",startSeconds:2,endSeconds:1}]), undefined, "Invalid timestamps should be rejected");
console.log("Narration rhythm and audio-alignment validation passed.");
