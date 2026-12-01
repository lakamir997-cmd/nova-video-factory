import type {VisualScene} from "../visual-director/types";
import {getSceneTypography} from "../typography/layout";
import {getVisualDesignProfile} from "../visual-director/design-system";

export interface NormalizedRect {x:number;y:number;width:number;height:number}
export type CompositionKind = "kinetic-asymmetric" | "ui-stack" | "isometric-stage" | "paper-layers" | "cinematic-negative-space" | "illustration-stage" | "geometric-grid";
export interface SceneCompositionPlan {
  kind: CompositionKind;
  canvas: {width:1080;height:1920};
  safe: NormalizedRect;
  title: NormalizedRect;
  subtitle: NormalizedRect;
  semantic: NormalizedRect;
  decoration: NormalizedRect;
  alignment: "right" | "center";
  movementAxis: "x" | "y" | "radial";
  hierarchy: "type-led" | "object-led" | "diagram-led" | "layer-led";
  depth: "flat" | "layered" | "spatial";
  contentDensity: "low" | "medium" | "high";
  titleLineCount: number;
  subtitleLineCount: number;
  rationale: string;
}

const rect=(x:number,y:number,width:number,height:number):NormalizedRect=>({x,y,width,height});
const safe=rect(.07,.08,.86,.84);
const GAP=.02;

const presets:Record<VisualScene["style"],Omit<SceneCompositionPlan,"canvas"|"safe"|"rationale"|"contentDensity"|"titleLineCount"|"subtitleLineCount"|"hierarchy"|"depth">>={
  "kinetic-type":{
    kind:"kinetic-asymmetric",title:rect(.1,.2,.8,.24),subtitle:rect(.1,.82,.8,.08),
    semantic:rect(.48,.49,.43,.3),decoration:rect(.58,.485,.34,.30),
    alignment:"right",movementAxis:"x",
  },
  "ui-motion":{
    kind:"ui-stack",title:rect(.1,.16,.8,.19),subtitle:rect(.1,.83,.8,.07),
    semantic:rect(.34,.43,.58,.36),decoration:rect(.32,.4,.6,.4),
    alignment:"right",movementAxis:"y",
  },
  "isometric-infographic":{
    kind:"isometric-stage",title:rect(.08,.14,.84,.19),subtitle:rect(.1,.83,.8,.07),
    semantic:rect(.34,.4,.58,.39),decoration:rect(.34,.38,.58,.42),
    alignment:"right",movementAxis:"y",
  },
  "paper-cutout":{
    kind:"paper-layers",title:rect(.08,.16,.84,.2),subtitle:rect(.1,.83,.8,.07),
    semantic:rect(.34,.43,.58,.36),decoration:rect(.32,.4,.6,.4),
    alignment:"right",movementAxis:"y",
  },
  "cinematic-metaphor":{
    kind:"cinematic-negative-space",title:rect(.08,.2,.55,.26),subtitle:rect(.08,.82,.72,.08),
    semantic:rect(.08,.51,.48,.29),decoration:rect(.55,.515,.38,.275),
    alignment:"right",movementAxis:"radial",
  },
  "flat-illustration":{
    kind:"illustration-stage",title:rect(.08,.17,.84,.2),subtitle:rect(.1,.83,.8,.07),
    semantic:rect(.39,.45,.53,.34),decoration:rect(.38,.42,.54,.38),
    alignment:"right",movementAxis:"x",
  },
  "geometric-motion":{
    kind:"geometric-grid",title:rect(.1,.2,.8,.23),subtitle:rect(.1,.83,.8,.07),
    semantic:rect(.43,.48,.48,.31),decoration:rect(.42,.48,.50,.31),
    alignment:"right",movementAxis:"radial",
  },
};

/** Use the same Persian line-wrapping implementation as the renderer, not a character-count guess. */
export function deriveSceneComposition(scene:VisualScene):SceneCompositionPlan {
  const preset=presets[scene.style];
  const designProfile=getVisualDesignProfile(scene.style);
  const titleText=(scene.onScreenText?.[0] || scene.action || scene.semanticAnchor || "").trim();
  const subtitleText=(scene.onScreenText?.slice(1).join(" · ") || scene.action || "").trim();
  const typography=getSceneTypography(scene.style,titleText,subtitleText);
  const titleLineCount=typography.title.lines.filter(line=>line.trim()).length;
  const subtitleLineCount=typography.subtitle.lines.filter(line=>line.trim()).length;
  const contentDensity=titleLineCount>=2 || subtitleLineCount>=2 ? "high"
    : titleLineCount===1 && subtitleLineCount===1 ? "medium" : "low";

  const roleOffset=scene.role==="hook"?-.025:scene.role==="takeaway"?.02:scene.role==="cta"?.01:0;
  const longTitle=titleLineCount>=2;
  const denseSubtitle=subtitleLineCount>=2;
  const title=rect(
    preset.title.x,
    preset.title.y+roleOffset-(longTitle?.018:0),
    preset.title.width,
    preset.title.height+(longTitle?.035:0),
  );
  const subtitle=rect(
    preset.subtitle.x,
    preset.subtitle.y-(denseSubtitle?.035:0),
    preset.subtitle.width,
    preset.subtitle.height+(denseSubtitle?.035:0),
  );

  // Keep both the concept motif and decorative stage clear of the actual subtitle box.
  // This is calculated per scene because each visual style has a different base geometry.
  // The decorative frame must clear both typography regions. Some role offsets
  // (notably takeaway) move a tall title close to the preset decoration start.
  const decorationY=Math.max(preset.decoration.y,title.y+title.height+GAP);
  const availableDecorationHeight=subtitle.y-GAP-decorationY;
  const decorationHeight=Math.min(preset.decoration.height,availableDecorationHeight);
  const decoration=rect(
    preset.decoration.x,
    decorationY,
    preset.decoration.width,
    decorationHeight,
  );

  const semanticShift=longTitle?.035:0;
  const semanticBottom=subtitle.y-GAP;
  const semanticY=preset.semantic.y+semanticShift;
  const semanticHeight=Math.min(
    preset.semantic.height-semanticShift-(denseSubtitle?.035:0),
    semanticBottom-semanticY,
  );
  const semantic=rect(preset.semantic.x,semanticY,preset.semantic.width,semanticHeight);

  const rationale=`style=${scene.style}; role=${scene.role}; titleLines=${titleLineCount}; subtitleLines=${subtitleLineCount}; density=${contentDensity}; adaptive ${preset.kind} layout`;
  return {...preset,kind:designProfile.composition,movementAxis:designProfile.movementAxis,hierarchy:designProfile.hierarchy,depth:designProfile.depth,alignment:designProfile.hierarchy==="diagram-led" || designProfile.hierarchy==="layer-led"?"center":preset.alignment,canvas:{width:1080,height:1920},safe,title,subtitle,semantic,decoration,contentDensity,titleLineCount,subtitleLineCount,rationale};
}

export function rectsOverlap(a:NormalizedRect,b:NormalizedRect,gap=0):boolean {
  return a.x < b.x+b.width+gap && a.x+a.width+gap > b.x &&
    a.y < b.y+b.height+gap && a.y+a.height+gap > b.y;
}

export function validateSceneComposition(plan:SceneCompositionPlan):string[] {
  const errors:string[]=[];
  const epsilon=1e-9;
  const zones:[string,NormalizedRect][]=[
    ["title",plan.title],["subtitle",plan.subtitle],["semantic",plan.semantic],["decoration",plan.decoration],
  ];
  for(const [name,r] of zones){
    if(![r.x,r.y,r.width,r.height].every(Number.isFinite)) {
      errors.push(`${name} contains a non-finite coordinate`);
      continue;
    }
    if(r.x<0||r.y<0||r.width<=0||r.height<=0||r.x+r.width>1||r.y+r.height>1)
      errors.push(`${name} lies outside the normalized canvas`);
    if(r.x<plan.safe.x-epsilon||r.y<plan.safe.y-epsilon||r.x+r.width>plan.safe.x+plan.safe.width+epsilon||r.y+r.height>plan.safe.y+plan.safe.height+epsilon)
      errors.push(`${name} crosses the safe area`);
  }
  if(rectsOverlap(plan.title,plan.subtitle,GAP)) errors.push("title overlaps subtitle");
  if(rectsOverlap(plan.title,plan.semantic,GAP)) errors.push("title overlaps semantic visual zone");
  if(rectsOverlap(plan.title,plan.decoration,GAP)) errors.push("title overlaps decoration zone");
  if(rectsOverlap(plan.subtitle,plan.decoration,GAP)) errors.push("subtitle overlaps decoration zone");
  if(rectsOverlap(plan.subtitle,plan.semantic,GAP)) errors.push("subtitle overlaps semantic visual zone");
  return errors;
}
