export const PERSIAN_FONT_FAMILY = '"Vazirmatn Variable", "Vazirmatn", Tahoma, sans-serif';

export const typographyTokens = {
  fontFamily: PERSIAN_FONT_FAMILY,
  direction: "rtl" as const,
  weights: {regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900},
  sizes: {eyebrow: 24, title: 68, kineticTitle: 84, subtitle: 29, caption: 20},
  lineHeights: {title: 1.28, subtitle: 1.55, compact: 1.2},
  colors: {primary: "#F8F7F2", secondary: "#D8E4E8"},
  safeArea: {horizontal: 88, top: 250, bottom: 180},
} as const;

export type TypographyRole = "title" | "subtitle" | "eyebrow" | "caption";

export function getTypographyPreset(role: TypographyRole, kinetic = false) {
  switch (role) {
    case "title":
      return {
        fontFamily: typographyTokens.fontFamily,
        fontSize: kinetic ? typographyTokens.sizes.kineticTitle : typographyTokens.sizes.title,
        fontWeight: typographyTokens.weights.black,
        lineHeight: typographyTokens.lineHeights.title,
        letterSpacing: "-0.035em",
        direction: typographyTokens.direction,
      };
    case "subtitle":
      return {
        fontFamily: typographyTokens.fontFamily,
        fontSize: typographyTokens.sizes.subtitle,
        fontWeight: typographyTokens.weights.medium,
        lineHeight: typographyTokens.lineHeights.subtitle,
        letterSpacing: "-0.01em",
        direction: typographyTokens.direction,
      };
    case "eyebrow":
      return {
        fontFamily: typographyTokens.fontFamily,
        fontSize: typographyTokens.sizes.eyebrow,
        fontWeight: typographyTokens.weights.extrabold,
        lineHeight: typographyTokens.lineHeights.compact,
        letterSpacing: "0",
        direction: typographyTokens.direction,
      };
    case "caption":
      return {
        fontFamily: typographyTokens.fontFamily,
        fontSize: typographyTokens.sizes.caption,
        fontWeight: typographyTokens.weights.semibold,
        lineHeight: typographyTokens.lineHeights.compact,
        letterSpacing: "0",
        direction: typographyTokens.direction,
      };
  }
}

type GraphemePart = {segment: string};
type GraphemeSegmenter = {segment: (value: string) => Iterable<GraphemePart>};
type GraphemeSegmenterConstructor = new (
  locales?: string | string[],
  options?: {granularity: "grapheme"}
) => GraphemeSegmenter;

const SegmenterConstructor = (Intl as unknown as {Segmenter?: GraphemeSegmenterConstructor}).Segmenter;
const persianGraphemeSegmenter = SegmenterConstructor
  ? new SegmenterConstructor("fa", {granularity: "grapheme"})
  : null;

function splitGraphemes(value: string): string[] {
  return persianGraphemeSegmenter
    ? Array.from(persianGraphemeSegmenter.segment(value), part => part.segment)
    : Array.from(value);
}

function withEllipsis(value: string, maxChars: number): string {
  const trimmed = value.replace(/[،؛:,.\\s]+$/u, "");
  const units = splitGraphemes(trimmed);
  if (units.length >= maxChars) units.splice(Math.max(0, maxChars - 1));
  return units.join("") + "…";
}

/** Word-aware Persian wrapping with grapheme-safe long-token breaks and a strict line cap. */
export function wrapPersianText(input: string, maxChars: number, maxLines: number): string[] {
  const lineLimit = Math.floor(maxLines);
  const charLimit = Math.floor(maxChars);
  if (!Number.isFinite(lineLimit) || !Number.isFinite(charLimit) || lineLimit < 1 || charLimit < 1) return [];

  const normalized = input.replace(/\\s+/gu, " ").trim();
  if (!normalized) return [];
  const words = normalized.split(" ");
  const lines: string[] = [];
  let current = "";
  let truncated = false;

  for (const word of words) {
    const units = splitGraphemes(word);
    if (units.length > charLimit) {
      if (current) {
        if (lines.length >= lineLimit - 1) {
          lines.push(current);
          current = "";
          truncated = true;
          break;
        }
        lines.push(current);
        current = "";
      }
      const chunks: string[] = [];
      for (let offset = 0; offset < units.length; offset += charLimit) {
        chunks.push(units.slice(offset, offset + charLimit).join(""));
      }
      for (let index = 0; index < chunks.length; index++) {
        if (index === chunks.length - 1) {
          current = chunks[index];
          continue;
        }
        if (lines.length >= lineLimit - 1) {
          lines.push(chunks[index]);
          truncated = true;
          break;
        }
        lines.push(chunks[index]);
      }
      if (truncated) break;
      continue;
    }

    const candidate = current ? current + " " + word : word;
    if (splitGraphemes(candidate).length <= charLimit) {
      current = candidate;
      continue;
    }

    if (current) {
      if (lines.length >= lineLimit - 1) {
        lines.push(current);
        current = "";
        truncated = true;
        break;
      }
      lines.push(current);
    }
    current = word;
  }

  if (!truncated && current) {
    if (lines.length < lineLimit) lines.push(current);
    else truncated = true;
  }
  if (truncated && lines.length) {
    const last = lines.length - 1;
    lines[last] = withEllipsis(lines[last], charLimit);
  }
  return lines;
}
