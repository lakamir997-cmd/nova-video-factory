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
const valid=deriveSceneComposition({style:"kinetic-type",role:"hook"} as VisualScene);
const outside={...valid,decoration:{...valid.decoration,x:.95}};
if(!validateSceneComposition(outside).some(error=>error.includes("decoration"))) throw new Error("Decoration outside safe area must be rejected.");
const overlap={...valid,decoration:{...valid.decoration,y:valid.title.y}};
if(!validateSceneComposition(overlap).some(error=>error.includes("title overlaps decoration"))) throw new Error("Title/decoration collision must be rejected.");
console.log("Scene composition planner passed: all 42 style/role combinations stay inside safe area; decoration bounds and title/subtitle collisions are guarded.");
