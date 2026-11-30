import type {VisualStyle} from "../scenario/types";
import {getTypographyPreset, wrapPersianText} from "./config";

export function getSceneTypography(style: VisualStyle, title: string, subtitle: string) {
  const kinetic = style === "kinetic-type";
  return {
    title: {...getTypographyPreset("title", kinetic), lines: wrapPersianText(title, kinetic ? 19 : 23, 2)},
    subtitle: {...getTypographyPreset("subtitle"), lines: wrapPersianText(subtitle, 54, 2)},
    eyebrow: getTypographyPreset("eyebrow"),
  };
}
