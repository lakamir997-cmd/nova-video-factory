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

function splitNarration(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?؟؛])\s+|(?<=،)\s+/u)
    .map((part) => part.trim())
    .filter(Boolean);
}

function phraseWeight(phrase: string): number {
  const words = phrase.split(/\s+/u).filter(Boolean).length;
  const pause = /[.!?؟؛]$/u.test(phrase) ? 0.8 : /،$/u.test(phrase) ? 0.35 : 0.1;
  return Math.max(1, words) + pause;
}

/**
 * Creates an estimated phrase rhythm from the written narration.
 * These timings are editorial estimates, not word-level timestamps from recorded audio.
 */
export function buildNarrationTimeline(text: string, durationSeconds: number): NarrationTimeline {
  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 1;
  const phrases = splitNarration(text);
  if (!phrases.length) return {durationSeconds: safeDuration, segments: []};

  const weights = phrases.map(phraseWeight);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = 0;

  const segments = phrases.map((phrase, index) => {
    const startSeconds = cursor;
    const allocation = safeDuration * (weights[index] / totalWeight);
    cursor = index === phrases.length - 1 ? safeDuration : cursor + allocation;
    return {
      index,
      phrase,
      startSeconds,
      endSeconds: cursor,
      emphasis: /مهم|دقت|یادت|نکته|اما|فقط|هرگز|اول/u.test(phrase) ? 1 : 0.72,
    };
  });

  return {durationSeconds: safeDuration, segments};
}

export function getActiveNarrationSegment(timeline: NarrationTimeline, second: number): NarrationSegment | undefined {
  if (!timeline.segments.length) return undefined;
  const safeSecond = Math.max(0, Math.min(second, timeline.durationSeconds));
  return timeline.segments.find((segment) => safeSecond >= segment.startSeconds && safeSecond < segment.endSeconds)
    ?? timeline.segments[timeline.segments.length - 1];
}
