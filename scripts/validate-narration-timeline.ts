import assert from "node:assert/strict";
import {buildNarrationTimeline, getActiveNarrationSegment} from "../src/engine/narration-sync/timeline";

const timeline = buildNarrationTimeline("اولویت با فصل مهم است. اما همه‌چیز را حفظ نکن، فقط نکته‌ها را مرور کن.", 12);
assert.equal(timeline.segments.length, 3, "Persian sentence punctuation should split narration into phrases");
assert.equal(timeline.segments[0].startSeconds, 0, "Timeline should start at zero");
assert.equal(timeline.segments.at(-1)?.endSeconds, 12, "Timeline should end at the requested duration");
assert.ok(timeline.segments.every((segment, index) => segment.endSeconds > segment.startSeconds && (index === 0 || segment.startSeconds === timeline.segments[index - 1].endSeconds)), "Segments should be positive and contiguous");
assert.equal(getActiveNarrationSegment(timeline, 0)?.index, 0, "First phrase should be active at the start");
assert.equal(getActiveNarrationSegment(timeline, 99)?.index, 2, "Time beyond the end should resolve to the final phrase");
assert.equal(buildNarrationTimeline("   ", 8).segments.length, 0, "Empty narration should return no segments");
console.log("Narration rhythm timeline validation passed.");
