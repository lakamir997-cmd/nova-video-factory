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

/** Word-aware Persian line wrapping with a strict line cap and visible ellipsis. */
export function wrapPersianText(input: string, maxChars: number, maxLines: number): string[] {
  const words = input.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? current + " " + word : word;
    if (next.length <= maxChars || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  const consumed = lines.join(" ").replace(/…$/, "").length;
  if (consumed < words.join(" ").length) {
    const last = lines.length - 1;
    if (last >= 0) lines[last] = lines[last].replace(/[،؛:,.\s]+$/, "") + "…";
  }
  return lines;
}
