import {deriveSceneComposition,validateSceneComposition} from "../src/engine/composition/scene-layout";
import type {VisualScene} from "../src/engine/visual-director/types";

const styles:VisualScene["style"][]=["kinetic-type","ui-motion","isometric-infographic","paper-cutout","cinematic-metaphor","flat-illustration","geometric-motion"];
const roles:VisualScene["role"][]=["hook","problem","insight","demonstration","takeaway","cta"];
for(const style of styles){
 for(const role of roles){
  const scene={style,role} as VisualScene;
  const plan=deriveSceneComposition(scene);
  const errors=validateSceneComposition(plan);
  if(errors.length) throw new Error(`${style}/${role}: ${errors.join("; ")}`);
  if(plan.canvas.width!==1080||plan.canvas.height!==1920) throw new Error("Composition canvas must be vertical 1080x1920.");
 }
}
// Exact safe-area boundary must tolerate IEEE-754 rounding (.55 + .38 vs .07 + .86).
const boundaryPlan={
 ...deriveSceneComposition({style:"kinetic-type",role:"hook"} as VisualScene),
 decoration:{x:.55,y:.515,width:.38,height:.275},
};
if(validateSceneComposition(boundaryPlan).some(error=>error==="decoration crosses the safe area"))
 throw new Error("Decoration exactly on the safe-area boundary must be accepted.");
// A real 0.01 overflow must still be rejected despite the epsilon.
const overflowPlan={...boundaryPlan,decoration:{...boundaryPlan.decoration,x:.56}};
if(!validateSceneComposition(overflowPlan).some(error=>error==="decoration crosses the safe area"))
 throw new Error("A 0.01 decoration overflow must be rejected.");
const valid=deriveSceneComposition({style:"kinetic-type",role:"hook"} as VisualScene);
const outside={...valid,decoration:{...valid.decoration,x:.95}};
if(!validateSceneComposition(outside).some(error=>error.includes("decoration"))) throw new Error("Decoration outside safe area must be rejected.");
const overlap={...valid,decoration:{...valid.decoration,y:valid.title.y}};
if(!validateSceneComposition(overlap).some(error=>error.includes("title overlaps decoration"))) throw new Error("Title/decoration collision must be rejected.");

const sparseScene={style:"cinematic-metaphor",role:"insight",onScreenText:["یک نکته"],action:"یک نکته",semanticAnchor:"مفهوم"} as VisualScene;
const denseScene={...sparseScene,onScreenText:["این یک عنوان آموزشی نسبتاً طولانی است که باید فضای بیشتری بگیرد","این زیرعنوان هم توضیح بیشتری دارد و ممکن است به چند خط تبدیل شود"]};
const sparsePlan=deriveSceneComposition(sparseScene);
const densePlan=deriveSceneComposition(denseScene);
if(densePlan.contentDensity!=="high" || densePlan.titleLineCount<2 || densePlan.subtitleLineCount<2) {
  throw new Error("Dense scene copy must be classified and measured as high-density content.");
}
if(densePlan.title.height<=sparsePlan.title.height || densePlan.semantic.y<=sparsePlan.semantic.y) {
  throw new Error("Long titles must reserve more title space and move the semantic zone down.");
}
if(validateSceneComposition(densePlan).length) {
  throw new Error("Adaptive high-density composition must remain collision-free and inside safe bounds: "+validateSceneComposition(densePlan).join("; "));
}
const ctaPlan=deriveSceneComposition({...sparseScene,role:"cta"});
if(ctaPlan.title.y<=sparsePlan.title.y) throw new Error("CTA title placement must account for beat role.");

console.log("Scene composition planner passed: all 42 style/role combinations stay inside safe area; decoration bounds and title/subtitle collisions are guarded.");
