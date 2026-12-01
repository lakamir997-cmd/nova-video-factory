import {deriveSceneComposition,validateSceneComposition} from "../src/engine/composition/scene-layout";
import type {VisualScene} from "../src/engine/visual-director/types";

const styles:VisualScene["style"][]=["kinetic-type","ui-motion","isometric-infographic","paper-cutout","cinematic-metaphor","flat-illustration","geometric-motion"];
const roles:VisualScene["role"][]=["hook","problem","insight","demonstration","takeaway","cta"];
const longTitle="این یک عنوان آموزشی نسبتاً طولانی است که باید در چند خط خوانا نمایش داده شود";
const longSubtitle="این زیرعنوان توضیحات تکمیلی بیشتری دارد و باید فضای کافی داشته باشد تا با تصویر و عناصر تزئینی برخورد نکند";

for(const style of styles){
 for(const role of roles){
  const sparse={style,role,onScreenText:["عنوان کوتاه","زیرعنوان کوتاه"],action:"اقدام"} as VisualScene;
  const plan=deriveSceneComposition(sparse);
  const errors=validateSceneComposition(plan);
  if(errors.length) throw new Error(`${style}/${role} sparse: ${errors.join("; ")}`);
  if(plan.canvas.width!==1080||plan.canvas.height!==1920) throw new Error("Composition canvas must be vertical 1080x1920.");

  const dense={...sparse,onScreenText:[longTitle,longSubtitle]};
  const densePlan=deriveSceneComposition(dense);
  const denseErrors=validateSceneComposition(densePlan);
  if(denseErrors.length) throw new Error(`${style}/${role} dense: ${denseErrors.join("; ")}`);
  if(densePlan.titleLineCount<2 || densePlan.subtitleLineCount<2 || densePlan.contentDensity!=="high")
    throw new Error(`${style}/${role}: renderer-wrapped line counts must classify dense content as high.`);
  if(densePlan.decoration.height>=deriveSceneComposition({...sparse,onScreenText:["عنوان کوتاه",longSubtitle]}).decoration.height)
    throw new Error(`${style}/${role}: dense subtitle must reserve additional vertical space from decoration.`);
  if(densePlan.semantic.y<=plan.semantic.y)
    throw new Error(`${style}/${role}: long title must move the semantic region below the title.`);
 }
}

// Empty copy is valid and must not invent a phantom subtitle line.
const emptyPlan=deriveSceneComposition({style:"cinematic-metaphor",role:"insight",onScreenText:[]} as VisualScene);
if(emptyPlan.titleLineCount!==0 || emptyPlan.subtitleLineCount!==0)
  throw new Error("Empty scene copy must report zero wrapped lines.");

// Exact safe-area boundary must tolerate IEEE-754 rounding.
const boundaryPlan={
 ...deriveSceneComposition({style:"kinetic-type",role:"hook"} as VisualScene),
 decoration:{x:.55,y:.515,width:.38,height:.275},
};
if(validateSceneComposition(boundaryPlan).some(error=>error==="decoration crosses the safe area"))
 throw new Error("Decoration exactly on the safe-area boundary must be accepted.");
const overflowPlan={...boundaryPlan,decoration:{...boundaryPlan.decoration,x:.56}};
if(!validateSceneComposition(overflowPlan).some(error=>error==="decoration crosses the safe area"))
 throw new Error("A 0.01 decoration overflow must be rejected.");

const valid=deriveSceneComposition({style:"kinetic-type",role:"hook"} as VisualScene);
const outside={...valid,decoration:{...valid.decoration,x:.95}};
if(!validateSceneComposition(outside).some(error=>error.includes("decoration"))) throw new Error("Decoration outside safe area must be rejected.");
const overlap={...valid,decoration:{...valid.decoration,y:valid.title.y}};
if(!validateSceneComposition(overlap).some(error=>error.includes("title overlaps decoration"))) throw new Error("Title/decoration collision must be rejected.");
const nonFinite={...valid,subtitle:{...valid.subtitle,x:Number.NaN}};
if(!validateSceneComposition(nonFinite).some(error=>error.includes("non-finite"))) throw new Error("Non-finite coordinates must be rejected.");

console.log("Scene composition planner passed: 42 sparse and 42 dense style/role combinations, renderer-consistent Persian line wrapping, collision/safe-area checks, empty copy and invalid geometry.");
