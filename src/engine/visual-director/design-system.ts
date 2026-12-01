import type {VisualStyle} from "../scenario/types";

export type DesignPalette = "midnight" | "plum" | "earth";
export type GraphicMotif = "kinetic-type" | "organic-shapes" | "interface-panels" | "isometric-planes" | "paper-layers" | "depth-rings" | "geometric-forms";
export type CompositionFamily = "kinetic-asymmetric" | "illustration-stage" | "ui-stack" | "isometric-stage" | "paper-layers" | "cinematic-negative-space" | "geometric-grid";

export interface VisualDesignProfile {
  readonly style: VisualStyle;
  readonly palette: DesignPalette;
  readonly motif: GraphicMotif;
  readonly composition: CompositionFamily;
  readonly hierarchy: "type-led" | "object-led" | "diagram-led" | "layer-led";
  readonly depth: "flat" | "layered" | "spatial";
  readonly movementAxis: "x" | "y" | "radial";
  readonly accent: "primary" | "secondary" | "highlight";
}

const profiles: Record<VisualStyle, VisualDesignProfile> = {
  "kinetic-type": {style:"kinetic-type",palette:"midnight",motif:"kinetic-type",composition:"kinetic-asymmetric",hierarchy:"type-led",depth:"flat",movementAxis:"x",accent:"highlight"},
  "flat-illustration": {style:"flat-illustration",palette:"earth",motif:"organic-shapes",composition:"illustration-stage",hierarchy:"object-led",depth:"layered",movementAxis:"x",accent:"primary"},
  "ui-motion": {style:"ui-motion",palette:"midnight",motif:"interface-panels",composition:"ui-stack",hierarchy:"type-led",depth:"layered",movementAxis:"y",accent:"secondary"},
  "isometric-infographic": {style:"isometric-infographic",palette:"plum",motif:"isometric-planes",composition:"isometric-stage",hierarchy:"diagram-led",depth:"spatial",movementAxis:"y",accent:"highlight"},
  "paper-cutout": {style:"paper-cutout",palette:"earth",motif:"paper-layers",composition:"paper-layers",hierarchy:"layer-led",depth:"layered",movementAxis:"y",accent:"primary"},
  "cinematic-metaphor": {style:"cinematic-metaphor",palette:"plum",motif:"depth-rings",composition:"cinematic-negative-space",hierarchy:"object-led",depth:"spatial",movementAxis:"radial",accent:"secondary"},
  "geometric-motion": {style:"geometric-motion",palette:"midnight",motif:"geometric-forms",composition:"geometric-grid",hierarchy:"object-led",depth:"flat",movementAxis:"radial",accent:"highlight"},
};

export function getVisualDesignProfile(style: VisualStyle): VisualDesignProfile {
  if (!Object.prototype.hasOwnProperty.call(profiles, style)) {
    throw new Error(`Unsupported visual design style: ${String(style)}`);
  }
  const profile = profiles[style];
  return {...profile};
}

export function getDesignPaletteKey(style: VisualStyle): DesignPalette {
  return getVisualDesignProfile(style).palette;
}

export function validateVisualDesignProfiles(): string[] {
  const errors: string[] = [];
  const supported: VisualStyle[] = ["kinetic-type","flat-illustration","ui-motion","isometric-infographic","paper-cutout","cinematic-metaphor","geometric-motion"];
  for (const style of supported) {
    const profile = profiles[style];
    if (!profile || profile.style !== style) errors.push(`Missing or mismatched design profile: ${style}`);
    if (!profile?.motif || !profile.composition || !profile.hierarchy || !profile.depth || !profile.movementAxis || !profile.accent) {
      errors.push(`Incomplete visual design profile: ${style}`);
    }
  }
  return errors;
}

export interface VisualDesignPalette {
  readonly background: string;
  readonly surface: string;
  readonly primary: string;
  readonly secondary: string;
  readonly highlight: string;
}

const palettes: Record<DesignPalette, VisualDesignPalette> = {
  midnight: {background:"#071522",surface:"#102b3b",primary:"#65dfc0",secondary:"#77b8f2",highlight:"#ffc777"},
  plum: {background:"#171323",surface:"#30233b",primary:"#f29b77",secondary:"#a9a0f5",highlight:"#f4d77a"},
  earth: {background:"#111b20",surface:"#26363b",primary:"#e8bd68",secondary:"#83c8bd",highlight:"#f28c82"},
};

export function getVisualDesignPalette(style: VisualStyle): VisualDesignPalette {
  return {...palettes[getVisualDesignProfile(style).palette]};
}
