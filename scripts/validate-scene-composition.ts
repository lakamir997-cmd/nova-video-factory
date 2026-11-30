import {deriveSceneComposition,validateSceneComposition} from "../src/engine/composition/scene-layout";
import type {VisualScene} from "../src/engine/visual-director/types";

const styles:VisualScene["style"][]=["kinetic-type","ui-motion","isometric-infographic","paper-cutout","cinematic-metaphor","flat-illustration","geometric-motion"];
for(const style of styles){
 const scene={style,role:"hook"} as VisualScene;
 const plan=deriveSceneComposition(scene);
 const errors=validateSceneComposition(plan);
 if(errors.length) throw new Error(`${style}: ${errors.join("; ")}`);
 if(plan.canvas.width!==1080||plan.canvas.height!==1920) throw new Error("Composition canvas must be vertical 1080x1920.");
}
console.log("Scene composition planner passed: all seven styles stay inside safe area and separate title, character and semantic zones.");
