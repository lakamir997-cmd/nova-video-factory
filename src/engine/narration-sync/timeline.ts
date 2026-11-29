export interface NarrationSegment {
  index: number;
  phrase: string;
  startSeconds: number;
  endSeconds: number;
  emphasis: number;
}
export interface NarrationTimeline {
  durationSeconds: number;
  segments: NarrationSegment[];
}
export interface AlignedWord {
  text: string;
  startSeconds: number;
  endSeconds: number;
}
function splitNarration(text: string): string[] {
  return text.replace(/\s+/g, " ").trim()
    .split(/(?<=[.!?؟؛])\s+|(?<=،)\s+/u).map((part) => part.trim()).filter(Boolean);
}
function phraseWeight(phrase: string): number {
  const words = phrase.split(/\s+/u).filter(Boolean).length;
  const pause = /[.!?؟؛]$/u.test(phrase) ? 0.8 : /،$/u.test(phrase) ? 0.35 : 0.1;
  return Math.max(1, words) + pause;
}
function emphasisFor(phrase: string): number {
  return /مهم|دقت|یادت|نکته|اما|فقط|هرگز|اول/u.test(phrase) ? 1 : 0.72;
}
/** Editorial estimate from script text; not measured audio alignment. */
export function buildNarrationTimeline(text: string, durationSeconds: number): NarrationTimeline {
  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 1;
  const phrases = splitNarration(text);
  if (!phrases.length) return {durationSeconds: safeDuration, segments: []};
  const weights = phrases.map(phraseWeight);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = 0;
  const segments = phrases.map((phrase, index) => {
    const startSeconds = cursor;
    cursor = index === phrases.length - 1 ? safeDuration : cursor + safeDuration * weights[index] / totalWeight;
    return {index, phrase, startSeconds, endSeconds: cursor, emphasis: emphasisFor(phrase)};
  });
  return {durationSeconds: safeDuration, segments};
}
/**
 * Builds phrase timing from word/chunk timestamps supplied by an external aligner.
 * Multi-word chunks are split evenly across their duration. Times are relative to the scene.
 * If alignment is incomplete or malformed, callers should use the script-based estimate.
 */
export function buildAlignedNarrationTimeline(
  text: string,
  durationSeconds: number,
  alignedWords: AlignedWord[],
): NarrationTimeline | undefined {
  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 1;
  const phrases = splitNarration(text);
  if (!phrases.length || !alignedWords.length) return undefined;
  const timedTokens: Array<{start: number; end: number}> = [];
  for (const item of alignedWords) {
    if (!Number.isFinite(item.startSeconds) || !Number.isFinite(item.endSeconds) ||
        item.startSeconds < 0 || item.endSeconds <= item.startSeconds) return undefined;
    const tokens = item.text.trim().split(/\s+/u).filter(Boolean);
    if (!tokens.length) continue;
    const duration = item.endSeconds - item.startSeconds;
    const weights = tokens.map((token) => Math.max(1, token.length));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let cursor = item.startSeconds;
    tokens.forEach((_, index) => {
      const end = index === tokens.length - 1 ? item.endSeconds : cursor + duration * weights[index] / total;
      timedTokens.push({start: cursor, end});
      cursor = end;
    });
  }
  const requiredTokens = phrases.reduce((sum, phrase) => sum + phrase.split(/\s+/u).filter(Boolean).length, 0);
  if (timedTokens.length < requiredTokens) return undefined;
  let tokenCursor = 0;
  const segments = phrases.map((phrase, index) => {
    const count = phrase.split(/\s+/u).filter(Boolean).length;
    const first = timedTokens[tokenCursor];
    const last = timedTokens[tokenCursor + count - 1];
    tokenCursor += count;
    const startSeconds = Math.max(0, Math.min(first.start, safeDuration));
    const endSeconds = Math.max(startSeconds, Math.min(last.end, safeDuration));
    return {index, phrase, startSeconds, endSeconds, emphasis: emphasisFor(phrase)};
  });
  if (segments.some((segment) => segment.endSeconds <= segment.startSeconds)) return undefined;
  return {durationSeconds: safeDuration, segments};
}
export function getActiveNarrationSegment(timeline: NarrationTimeline, second: number): NarrationSegment | undefined {
  if (!timeline.segments.length) return undefined;
  const safeSecond = Math.max(0, Math.min(second, timeline.durationSeconds));
  return timeline.segments.find((segment) => safeSecond >= segment.startSeconds && safeSecond < segment.endSeconds)
    ?? timeline.segments[timeline.segments.length - 1];
}
