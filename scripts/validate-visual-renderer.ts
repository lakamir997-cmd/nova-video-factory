import {EXAM_NIGHT_DURATION_FRAMES,EXAM_NIGHT_VISUAL_DIRECTION} from "../src/episode/VisualDirectorEpisode";
import {createVisualDirection,validateVisualDirection} from "../src/engine/visual-director";
import {examNightScenario} from "../src/episode/fixtures/examNightScenario";
import {chooseMotif,shouldRenderSemanticMotif} from "../src/episode/SemanticActionVisual";
import {buildVisualLayerPlan} from "../src/engine/visual-director/render-plan";
import {getVisualDesignPalette, getVisualDesignProfile} from "../src/engine/visual-director/design-system";
import type {VisualStyle} from "../src/engine/scenario/types";
import {deriveSceneComposition} from "../src/engine/composition/scene-layout";
import {sampleSceneTransition} from "../src/engine/graphics/motion";
const errors=validateVisualDirection(EXAM_NIGHT_VISUAL_DIRECTION);
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
if(EXAM_NIGHT_DURATION_FRAMES!==1350) throw new Error("Expected a 45-second / 1350-frame composition.");
if(EXAM_NIGHT_VISUAL_DIRECTION.scenes.length!==6) throw new Error("Expected six story beats.");
const dynamicScenes=createVisualDirection({scenario:examNightScenario}).scenes;
const expectedMotifs=["radar","radar","question","priority","sleep","question"];

const supportedStyles: VisualStyle[]=["kinetic-type","flat-illustration","ui-motion","isometric-infographic","paper-cutout","cinematic-metaphor","geometric-motion"];
const styleFixture=dynamicScenes[0];
for(const style of supportedStyles){
  const styledScene={...styleFixture,style};
  const profile=getVisualDesignProfile(style);
  const palette=getVisualDesignPalette(style);
  const composition=deriveSceneComposition(styledScene);
  if(composition.kind!==profile.composition || composition.movementAxis!==profile.movementAxis || composition.hierarchy!==profile.hierarchy || composition.depth!==profile.depth){
    throw new Error(`Style ${style}: design profile is not fully connected to composition.`);
  }
  if(!palette[profile.accent]) throw new Error(`Style ${style}: accent token is missing from its palette.`);
}
console.log(`✓ All ${supportedStyles.length} design profiles map to palette, motif and composition contracts.`);

dynamicScenes.forEach((scene)=>{
  const plan=buildVisualLayerPlan(scene);
  const design=getVisualDesignProfile(scene.style);
  const composition=deriveSceneComposition(scene);
  if(composition.kind!==design.composition || composition.movementAxis!==design.movementAxis || composition.hierarchy!==design.hierarchy || composition.depth!==design.depth) throw new Error(`Scene ${scene.id}: composition does not follow its visual design profile.`);
  if(!plan.environment || !plan.subject || !plan.semanticObject) {
    throw new Error(`Scene ${scene.id}: required Director layers are not connected to the renderer plan.`);
  }
  if(scene.onScreenText.length>0 && !plan.typography) {
    throw new Error(`Scene ${scene.id}: typography layer was not connected.`);
  }
});
dynamicScenes.forEach((scene,index)=>{
  const actual=chooseMotif(scene);
  if(actual!==expectedMotifs[index]) throw new Error(`Scene ${scene.id}: expected ${expectedMotifs[index]} motif, received ${actual}.`);
});
console.log("✓ Visual Director fixture: six scenes, 45 seconds, 1350 frames.");
if(shouldRenderSemanticMotif(dynamicScenes[1])) throw new Error("UI-motion cards must not receive a colliding semantic overlay.");
if(shouldRenderSemanticMotif(dynamicScenes[3])) throw new Error("Isometric infographic must not receive a colliding semantic overlay.");
if(shouldRenderSemanticMotif(dynamicScenes[4])) throw new Error("Paper-cutout layers must not receive a colliding semantic overlay.");
console.log("✓ Semantic motifs: radar, radar, question, priority, sleep, question.");
console.log("✓ Dedicated UI, isometric and paper-cutout stages avoid duplicate overlays.");

const sampleScene = dynamicScenes[0];
const duplicateKindScene = {
  ...sampleScene,
  layers: [...sampleScene.layers, {...sampleScene.layers.find(layer => layer.kind === "semantic-object")!, id: "duplicate-semantic"}],
};
if (!validateVisualDirection({...EXAM_NIGHT_VISUAL_DIRECTION, scenes: [duplicateKindScene, ...EXAM_NIGHT_VISUAL_DIRECTION.scenes.slice(1)]}).some(error => error.includes("فقط یک لایه"))) {
  throw new Error("Duplicate layer kinds must be rejected by Visual Director validation.");
}
let duplicatePlanRejected = false;
try { buildVisualLayerPlan(duplicateKindScene); } catch { duplicatePlanRejected = true; }
if (!duplicatePlanRejected) throw new Error("Renderer plan must not silently discard duplicate layer kinds.");
const entryTransition = sampleSceneTransition(0, 180, 30, true, true);
const middleTransition = sampleSceneTransition(90, 180, 30, true, true);
const exitTransition = sampleSceneTransition(179, 180, 30, true, true);
if (entryTransition.translateX <= 0 || middleTransition.translateX !== 0 || exitTransition.translateY >= 0) {
  throw new Error("Scene transition motion must enter, settle, and move out at the scene boundary.");
}
console.log("✓ Duplicate layer kinds are rejected instead of silently dropped.");
console.log("✓ Scene transition cues drive deterministic entry and exit motion.");
