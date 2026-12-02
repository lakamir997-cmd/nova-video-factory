import {planScenario} from "../src/engine/scenario/planner";
import {createVisualDirection, validateVisualDirection} from "../src/engine/visual-director";
import {getVisualDesignProfile, getVisualDesignPalette, validateVisualDesignProfiles} from "../src/engine/visual-director/design-system";
import type {VisualStyle} from "../src/engine/scenario/types";

const designErrors=validateVisualDesignProfiles();
if(designErrors.length) throw new Error("Visual design profiles invalid: "+designErrors.join("; "));
const supportedStyles: VisualStyle[]=["kinetic-type","flat-illustration","ui-motion","isometric-infographic","paper-cutout","cinematic-metaphor","geometric-motion"];
for(const style of supportedStyles){
  const profile=getVisualDesignProfile(style);
  const palette=getVisualDesignPalette(style);
  if(profile.style!==style || !profile.motif || !profile.composition || !profile.accent) throw new Error(`Incomplete visual design profile for ${style}.`);
  if(!palette.background || !palette.surface || !palette.primary || !palette.secondary || !palette.highlight) throw new Error(`Incomplete palette for ${style}.`);
  const secondRead=getVisualDesignProfile(style);
  if(secondRead.style!==style || secondRead.motif!==profile.motif) throw new Error(`Design profile lookup is not stable for ${style}.`);
  if(secondRead===profile) throw new Error(`Design profile lookup must return a defensive copy for ${style}.`);
  if(getVisualDesignPalette(style)===palette) throw new Error(`Design palette lookup must return a defensive copy for ${style}.`);
}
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
const direction=createVisualDirection({scenario,environmentId:"graphic-space"});
const errors=validateVisualDirection(direction);
if(errors.length){
  console.error("Visual Director validation failed:\n"+errors.map(e=>"- "+e).join("\n"));
  process.exit(1);
}
const styleCount=new Set(direction.scenes.map(s=>s.style)).size;
console.log(`✓ Visual Director: ${direction.scenes.length} scenes, ${scenario.durationSeconds}s, ${styleCount} dominant styles.`);
console.log("✓ Consistent graphic environment, semantic layers, and continuous timing.");
console.log(`✓ Visual design system: ${supportedStyles.length} complete style profiles.`);

for(const invalidStyle of ["unsupported-style","constructor","__proto__"]){
  let rejected=false;
  try { getVisualDesignProfile(invalidStyle as VisualStyle); } catch { rejected=true; }
  if(!rejected) throw new Error(`Unsupported visual style ${invalidStyle} must fail with a clear error.`);
}
