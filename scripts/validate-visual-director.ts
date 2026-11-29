import {planScenario} from "../src/engine/scenario/planner";
import {createVisualDirection, validateVisualDirection} from "../src/engine/visual-director";

const scenario=planScenario({
  topic:"روش درست درس خواندن در شب امتحان",
  audience:"دانش‌آموزان دبیرستانی فارسی‌زبان",
  durationSeconds:45,
  tone:"friendly",
  keyPoints:[
    "مباحث مهم و پرتکرار را مشخص کن.",
    "به جای چندبارخوانی منفعل، از خودت سؤال بپرس.",
    "مطالب را با روش بازیابی فعال مرور کن.",
    "زمان باقی‌مانده را بین مباحث تقسیم کن.",
    "خواب کافی را فدای ساعت‌های بی‌کیفیت مطالعه نکن."
  ]
});
const direction=createVisualDirection({scenario,characterId:"nova-controller",environmentId:"exam-control-tower"});
const errors=validateVisualDirection(direction);
if(errors.length){
  console.error("Visual Director validation failed:\n"+errors.map(e=>"- "+e).join("\n"));
  process.exit(1);
}
const styleCount=new Set(direction.scenes.map(s=>s.style)).size;
console.log(`✓ Visual Director: ${direction.scenes.length} scenes, ${scenario.durationSeconds}s, ${styleCount} dominant styles.`);
console.log("✓ Stable character/environment, semantic layers, and continuous timing.");
