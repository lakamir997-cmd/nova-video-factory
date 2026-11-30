import type {ScenarioBeat, VisualStyle} from "../scenario/types";
import {PERSIAN_FONT_FAMILY} from "../typography/config";
import type {ArtDirection, VisualDirectorDocument, VisualDirectorInput, VisualLayer, VisualScene} from "./types";

const palettes = [
  {background:"#071522",surface:"#102b3b",primary:"#65dfc0",secondary:"#77b8f2",highlight:"#ffc777"},
  {background:"#171323",surface:"#30233b",primary:"#f29b77",secondary:"#a9a0f5",highlight:"#f4d77a"},
  {background:"#111b20",surface:"#26363b",primary:"#e8bd68",secondary:"#83c8bd",highlight:"#f28c82"},
];
const styleColor: Record<VisualStyle,string> = {
  "kinetic-type":"#ffc777","flat-illustration":"#65dfc0","ui-motion":"#77b8f2",
  "isometric-infographic":"#a9a0f5","paper-cutout":"#f29b77",
  "cinematic-metaphor":"#83c8bd","geometric-motion":"#f4d77a",
};
const motionFor = (role: ScenarioBeat["role"]): VisualLayer["entrance"] => ({
  hook:"reveal",problem:"assemble",insight:"transform",demonstration:"follow",takeaway:"settle",cta:"exit",
})[role] as VisualLayer["entrance"];

function makeLayers(beat: ScenarioBeat): VisualLayer[] {
  const motion = motionFor(beat.role);
  const layers: VisualLayer[] = [
    {id:beat.id+"-environment",kind:"environment",purpose:"محیطی که موقعیت روایت را قابل تشخیص می‌کند؛ نه پس‌زمینه تزئینی.",entrance:"reveal",emphasis:"low"},
    {id:beat.id+"-subject",kind:"subject",purpose:beat.subjectAction,entrance:motion,emphasis:"high"},
    {id:beat.id+"-meaning",kind:"semantic-object",purpose:beat.visualConcept,entrance:beat.role==="problem"?"assemble":beat.role==="insight"?"transform":"follow",emphasis:"high"},
  ];
  if (beat.onScreenText.length) layers.push({id:beat.id+"-type",kind:"typography",purpose:"نمایش کوتاه مفهوم کلیدی؛ متن نباید نریشن را کلمه‌به‌کلمه تکرار کند.",entrance:"reveal",emphasis:"medium"});
  if (beat.role==="hook" || beat.role==="takeaway") layers.push({id:beat.id+"-atmosphere",kind:"atmosphere",purpose:"عمق و حس صحنه با حرکت بسیار محدود.",entrance:"settle",emphasis:"low"});
  return layers;
}

function artDirection(scenario: VisualDirectorInput["scenario"], characterId: string, environmentId: string): ArtDirection {
  const roleColors = scenario.beats.map(b => styleColor[b.visualStyles[0]]).filter(Boolean);
  const palette = palettes[scenario.topic.length % palettes.length];
  return {
    palette:{...palette,highlight:roleColors[0] ?? palette.highlight},
    typography:{family:PERSIAN_FONT_FAMILY,direction:"rtl",hierarchy:"expressive",maxLines:2},
    characterId,environmentId,
    continuityRules:[
      "شناسه و ویژگی‌های ظاهری سوژه اصلی در تمام صحنه‌ها ثابت بماند.",
      "تغییر سبک باید از نیاز معنایی ضرباهنگ بیاید؛ پالت و هویت سوژه عوض نشود.",
      "محیط فقط هنگام تغییر واقعی موقعیت روایت عوض شود.",
      "حرکت هر عنصر باید معنای نریشن یا کنش را تقویت کند؛ حرکت تزئینی ممنوع.",
      "از کارت شیشه‌ای، نوار پیشرفت و متن شناور به‌عنوان الگوی پیش‌فرض استفاده نشود.",
    ],
  };
}

function compileScene(beat: ScenarioBeat, previous?: ScenarioBeat, characterId="nova-main", environmentId="story-world"): VisualScene {
  const style = beat.visualStyles[0] ?? "flat-illustration";
  const supportingStyles = beat.visualStyles.slice(1);
  return {
    id:beat.id,role:beat.role,startSecond:beat.startSecond,durationSeconds:beat.durationSeconds,
    style,supportingStyles,environmentId,subjectId:characterId,
    semanticAnchor:beat.visualConcept,narrationCue:beat.narration,action:beat.subjectAction,camera:beat.camera,
    transitionIn:previous ? "ورود از امتداد جهت حرکت عنصر محوری صحنه قبل؛ کات فقط اگر معنا یا مکان عوض شود." : "شروع از تصویر معنادار؛ بدون لوگوی مقدماتی.",
    transitionOut:beat.transitionOut,soundCue:beat.soundDesign,onScreenText:beat.onScreenText,
    layers:makeLayers(beat),
  };
}

export function createVisualDirection(input: VisualDirectorInput): VisualDirectorDocument {
  const {scenario}=input;
  const characterId=input.characterId ?? "nova-main";
  const environmentId=input.environmentId ?? "story-world";
  return {
    schemaVersion:1,sourceTitle:scenario.title,durationSeconds:scenario.durationSeconds,fps:30,
    artDirection:artDirection(scenario,characterId,environmentId),
    scenes:scenario.beats.map((beat,index)=>compileScene(beat,index ? scenario.beats[index-1] : undefined,characterId,environmentId)),
    globalRules:[
      "هر صحنه از نریشن و مفهوم خودش ساخته شود؛ از چیدمان ثابت برای همه صحنه‌ها استفاده نشود.",
      "سبک غالب هر صحنه از نخستین visualStyle همان ضرباهنگ تعیین می‌شود.",
      "سبک‌های پشتیبان فقط در خدمت کنش اصلی باشند و به کلاژ بی‌دلیل تبدیل نشوند.",
      "زمان‌بندی خروجی دقیقاً از سناریو پیروی کند؛ تدوین نباید نریشن را جلو یا عقب بیندازد.",
    ],
  };
}
