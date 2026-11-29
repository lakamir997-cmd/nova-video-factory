import assert from "node:assert/strict";
import {deriveSceneActingPlan} from "../src/engine/acting/scene-director";
import type {VisualScene} from "../src/engine/visual-director/types";
const scene = (overrides: Partial<VisualScene>): VisualScene => ({
  id:"acting-test",role:"demonstration",startSecond:0,durationSeconds:5,
  style:"flat-illustration",supportingStyles:[],environmentId:"test",subjectId:"nova",
  semanticAnchor:"",narrationCue:"",action:"",camera:"",transitionIn:"",transitionOut:"",
  soundCue:"",onScreenText:[],layers:[],...overrides,
});
assert.equal(deriveSceneActingPlan(scene({action:"کتاب را بردار"})).action,"grab");
assert.equal(deriveSceneActingPlan(scene({action:"به سمت چپ حرکت کن"})).facing,"left");
assert.equal(deriveSceneActingPlan(scene({narrationCue:"وقت کم است، سریع شروع کن"})).emphasis,"high");
assert.equal(deriveSceneActingPlan(scene({role:"cta"})).action,"wave");
assert.equal(deriveSceneActingPlan(scene({action:"بنشین و استراحت کن"})).action,"sit");
console.log("Scene acting director validation passed.");
