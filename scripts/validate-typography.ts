import {readFileSync} from "node:fs";
import {getSceneTypography} from "../src/engine/typography/layout";
import {PERSIAN_FONT_FAMILY, typographyTokens, wrapPersianText} from "../src/engine/typography/config";

if (!PERSIAN_FONT_FAMILY.includes("Vazirmatn Variable")) throw new Error("Bundled variable font is not configured.");
if (typographyTokens.direction !== "rtl") throw new Error("Persian typography direction must be RTL.");
const title = "تمرکز و خواب با گوشی";
const lines = wrapPersianText(title, 18, 2);
if (lines.length > 2 || !lines.length || !lines.join(" ").includes("گوشی")) throw new Error("Persian title wrapping failed.");
const longTitle = wrapPersianText("تمرکز و خواب بهتر با مدیریت استفاده از گوشی", 18, 2);
if (longTitle.length > 2 || !longTitle.at(-1)?.endsWith("…")) throw new Error("Long Persian title should be visibly truncated at the line cap.");
const preset = getSceneTypography("kinetic-type", title, "اعلان‌های غیرضروری را خاموش کن و پیش از خواب گوشی را کنار بگذار.");
if (preset.title.fontSize <= preset.subtitle.fontSize || preset.title.lines.length > 2) throw new Error("Typography hierarchy or title line cap failed.");
if (preset.subtitle.lines.length > 2 || preset.eyebrow.direction !== "rtl") throw new Error("Subtitle line cap or RTL direction failed.");
const legacyComponents = [
  "../src/episode/VisualDirectorEpisode.tsx",
  "../src/episode/ExamNightMotion.tsx",
  "../src/episode/GraphicMotionShowcase.tsx",
];
for (const componentPath of legacyComponents) {
  const source = readFileSync(new URL(componentPath, import.meta.url), "utf8");
  if (!source.includes("PERSIAN_FONT_FAMILY")) {
    throw new Error(`Component does not use the shared Persian font family: ${componentPath}`);
  }
  if (/fontFamily\\s*:\\s*["']Vazirmatn/.test(source) || /const (?:font|fa)\\s*=\\s*["']Vazirmatn/.test(source)) {
    throw new Error(`Component still hardcodes a legacy Vazirmatn font family: ${componentPath}`);
  }
}
console.log("Persian typography validation passed: bundled font, RTL hierarchy, bounded line wrapping and shared font migration.");
