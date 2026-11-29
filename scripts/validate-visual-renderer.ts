import {EXAM_NIGHT_DURATION_FRAMES,EXAM_NIGHT_VISUAL_DIRECTION} from "../src/episode/VisualDirectorEpisode";
import {validateVisualDirection} from "../src/engine/visual-director";
const errors=validateVisualDirection(EXAM_NIGHT_VISUAL_DIRECTION);
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
if(EXAM_NIGHT_DURATION_FRAMES!==1350) throw new Error("Expected a 45-second / 1350-frame composition.");
if(EXAM_NIGHT_VISUAL_DIRECTION.scenes.length!==6) throw new Error("Expected six story beats.");
console.log("✓ Visual Director Remotion fixture: six scenes, 45 seconds, 1350 frames.");
