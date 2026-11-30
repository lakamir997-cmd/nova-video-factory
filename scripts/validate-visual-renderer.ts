import {EXAM_NIGHT_DURATION_FRAMES,EXAM_NIGHT_VISUAL_DIRECTION} from "../src/episode/VisualDirectorEpisode";
import {createVisualDirection,validateVisualDirection} from "../src/engine/visual-director";
import {examNightScenario} from "../src/episode/fixtures/examNightScenario";
import {chooseMotif} from "../src/episode/SemanticActionVisual";
const errors=validateVisualDirection(EXAM_NIGHT_VISUAL_DIRECTION);
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
if(EXAM_NIGHT_DURATION_FRAMES!==1350) throw new Error("Expected a 45-second / 1350-frame composition.");
if(EXAM_NIGHT_VISUAL_DIRECTION.scenes.length!==6) throw new Error("Expected six story beats.");
const dynamicScenes=createVisualDirection({scenario:examNightScenario}).scenes;
const expectedMotifs=["radar","radar","question","priority","sleep","question"];
dynamicScenes.forEach((scene,index)=>{
  const actual=chooseMotif(scene);
  if(actual!==expectedMotifs[index]) throw new Error(`Scene ${scene.id}: expected ${expectedMotifs[index]} motif, received ${actual}.`);
});
console.log("✓ Visual Director fixture: six scenes, 45 seconds, 1350 frames.");
console.log("✓ Semantic motifs: radar, radar, question, priority, sleep, question.");
