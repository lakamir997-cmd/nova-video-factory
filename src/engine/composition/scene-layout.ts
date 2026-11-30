import type {VisualScene} from "../visual-director/types";

export interface NormalizedRect {x:number;y:number;width:number;height:number}
export type CompositionKind = "kinetic-asymmetric" | "ui-stack" | "isometric-stage" | "paper-layers" | "cinematic-negative-space" | "illustration-stage" | "geometric-grid";
export interface SceneCompositionPlan {
  kind: CompositionKind;
  canvas: {width:1080;height:1920};
  safe: NormalizedRect;
  title: NormalizedRect;
  subtitle: NormalizedRect;
  actor: NormalizedRect | null;
  semantic: NormalizedRect;
  decoration: NormalizedRect;
  alignment: "right" | "center";
  movementAxis: "x" | "y" | "radial";
  rationale: string;
}

const rect=(x:number,y:number,width:number,height:number):NormalizedRect=>({x,y,width,height});
const safe=rect(.07,.08,.86,.84);

const presets:Record<VisualScene["style"],Omit<SceneCompositionPlan,"canvas"|"safe"|"rationale">>={
  "kinetic-type":{
    kind:"kinetic-asymmetric",title:rect(.1,.2,.8,.24),subtitle:rect(.1,.82,.8,.08),
    actor:rect(.07,.53,.27,.31),semantic:rect(.48,.49,.43,.3),decoration:rect(.58,.42,.34,.38),
    alignment:"right",movementAxis:"x",
  },
  "ui-motion":{
    kind:"ui-stack",title:rect(.1,.16,.8,.19),subtitle:rect(.1,.83,.8,.07),
    actor:rect(.06,.57,.23,.27),semantic:rect(.34,.43,.58,.36),decoration:rect(.32,.4,.6,.4),
    alignment:"right",movementAxis:"y",
  },
  "isometric-infographic":{
    kind:"isometric-stage",title:rect(.08,.14,.84,.19),subtitle:rect(.1,.83,.8,.07),
    actor:rect(.05,.59,.22,.25),semantic:rect(.34,.4,.6,.39),decoration:rect(.32,.38,.62,.42),
    alignment:"right",movementAxis:"y",
  },
  "paper-cutout":{
    kind:"paper-layers",title:rect(.08,.16,.84,.2),subtitle:rect(.1,.83,.8,.07),
    actor:rect(.06,.58,.23,.27),semantic:rect(.34,.43,.58,.36),decoration:rect(.32,.4,.6,.4),
    alignment:"right",movementAxis:"y",
  },
  "cinematic-metaphor":{
    kind:"cinematic-negative-space",title:rect(.08,.2,.55,.26),subtitle:rect(.08,.82,.72,.08),
    actor:rect(.66,.53,.26,.32),semantic:rect(.08,.51,.48,.29),decoration:rect(.55,.43,.38,.4),
    alignment:"right",movementAxis:"radial",
  },
  "flat-illustration":{
    kind:"illustration-stage",title:rect(.08,.17,.84,.2),subtitle:rect(.1,.83,.8,.07),
    actor:rect(.06,.56,.25,.29),semantic:rect(.39,.45,.53,.34),decoration:rect(.36,.42,.58,.38),
    alignment:"right",movementAxis:"x",
  },
  "geometric-motion":{
    kind:"geometric-grid",title:rect(.1,.2,.8,.23),subtitle:rect(.1,.83,.8,.07),
    actor:rect(.07,.56,.24,.28),semantic:rect(.43,.48,.48,.31),decoration:rect(.4,.44,.54,.36),
    alignment:"right",movementAxis:"radial",
  },
};

export function deriveSceneComposition(scene:VisualScene):SceneCompositionPlan {
  const preset=presets[scene.style];
  const roleOffset=scene.role==="hook"?-.025:scene.role==="takeaway"?.02:0;
  const title=rect(preset.title.x,preset.title.y+roleOffset,preset.title.width,preset.title.height);
  const rationale=`style=${scene.style}; role=${scene.role}; ${preset.kind} reserves separate text, character and concept zones`;
  return { ...preset,canvas:{width:1080,height:1920},safe,title,safe,rationale };
}

export function rectsOverlap(a:NormalizedRect,b:NormalizedRect,gap=0):boolean {
  return a.x < b.x+b.width+gap && a.x+a.width+gap > b.x &&
    a.y < b.y+b.height+gap && a.y+a.height+gap > b.y;
}

export function validateSceneComposition(plan:SceneCompositionPlan):string[] {
  const errors:string[]=[];
  const zones:[string,NormalizedRect][]=[
    ["title",plan.title],["subtitle",plan.subtitle],["semantic",plan.semantic],
    ...(plan.actor?[["actor",plan.actor] as [string,NormalizedRect]]:[]),
  ];
  for(const [name,r] of zones){
    if(r.x<0||r.y<0||r.width<=0||r.height<=0||r.x+r.width>1||r.y+r.height>1)
      errors.push(`${name} lies outside the normalized canvas`);
    if(r.x<plan.safe.x||r.y<plan.safe.y||r.x+r.width>plan.safe.x+plan.safe.width||r.y+r.height>plan.safe.y+plan.safe.height)
      errors.push(`${name} crosses the safe area`);
  }
  if(rectsOverlap(plan.title,plan.subtitle,.015)) errors.push("title overlaps subtitle");
  if(plan.actor&&rectsOverlap(plan.title,plan.actor,.02)) errors.push("title overlaps character zone");
  if(rectsOverlap(plan.title,plan.semantic,.015)) errors.push("title overlaps semantic visual zone");
  if(plan.actor&&rectsOverlap(plan.actor,plan.semantic,.035)) errors.push("character and semantic visual zones collide");
  return errors;
}
