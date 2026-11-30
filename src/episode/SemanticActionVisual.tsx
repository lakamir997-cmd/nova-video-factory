import React from "react";
import {interpolate, useCurrentFrame} from "remotion";
import type {VisualScene} from "../engine/visual-director";
import {PERSIAN_FONT_FAMILY} from "../engine/typography/config";
import type {SceneCompositionPlan} from "../engine/composition/scene-layout";
import {buildAlignedNarrationTimeline, buildNarrationTimeline, getActiveNarrationSegment, type AlignedWord} from "../engine/narration-sync/timeline";

type Motif = "radar" | "time" | "question" | "book" | "priority" | "sleep" | "path" | "speech" | "focus";

export function chooseMotif(scene: VisualScene): Motif {
  const text = [scene.semanticAnchor, scene.action, scene.narrationCue, ...scene.onScreenText].join(" ").toLowerCase();
  // In a demonstration beat, preserve the explicit teaching structure over its transport metaphor.
  if (scene.role === "demonstration" && /اولویت|اولویت‌بندی/.test(text)) return "priority";
  if (/سؤال|سوال|بپرس|پاسخ|جواب|یادآور|پرسش/.test(text)) return "question";
  // Specific story objects must win over broad words such as «شب» in the topic/title.
  if (/برج مراقبت|رادار|هواپیما|باند فرود/.test(text)) return "radar";
  if (/خواب|استراحت|بخواب|خسته/.test(text)) return "sleep";
  if (/زمان|دقیقه|ساعت|مهلت|برنامه|تقسیم/.test(text)) return "time";
  if (/اولویت|مهم|پرتکرار|انتخاب|مرتب/.test(text)) return "priority";
  if (/کتاب|درس|فصل|جزوه|مطالعه|خواندن/.test(text)) return "book";
  if (/مرحله|گام|مسیر|قدم|ترتیب/.test(text)) return "path";
  if (/گفت|بلند|توضیح|تعریف/.test(text)) return "speech";
  return "focus";
}

export function shouldRenderSemanticMotif(scene: VisualScene): boolean {
  // These styles already own the full concept stage; a second full-size SVG collides with their cards/layers.
  return !["ui-motion", "isometric-infographic", "paper-cutout"].includes(scene.style);
}

const titles: Record<Motif, string> = {
  radar: "برج مراقبت", time: "مدیریت زمان", question: "بازیابی فعال", book: "محتوای درسی",
  priority: "اولویت‌بندی", sleep: "استراحت هوشمند", path: "گام‌های اجرا",
  speech: "توضیح با صدای بلند", focus: "تمرکز روی مفهوم",
};

export const SemanticActionVisual: React.FC<{scene: VisualScene; alignedWords?: AlignedWord[]; composition: SceneCompositionPlan}> = ({scene, alignedWords, composition}) => {
  const frame = useCurrentFrame();
  if (!shouldRenderSemanticMotif(scene)) return null;
  const motif = chooseMotif(scene);
  const narrationTimeline = (alignedWords?.length ? buildAlignedNarrationTimeline(scene.narrationCue, scene.durationSeconds, alignedWords) : undefined) ?? buildNarrationTimeline(scene.narrationCue, scene.durationSeconds);
  const activeNarration = getActiveNarrationSegment(narrationTimeline, frame / 30);
  const phrasePulse = activeNarration ? 1 + Math.sin((frame - activeNarration.startSeconds * 30) / 5) * 0.025 * activeNarration.emphasis : 1;
  const progress = interpolate(frame, [0, 18], [0, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp"});
  const accent = motif === "radar" || motif === "book" ? "#65dfc0" : motif === "sleep" ? "#a9a0f5" : motif === "time" ? "#ffc777" : "#77b8f2";
  return <div style={{position:"absolute",left:`${composition.semantic.x * 100}%`,top:`${composition.semantic.y * 100}%`,width:`${composition.semantic.width * 100}%`,height:`${composition.semantic.height * 100}%`,opacity:progress,transform:`translateY(${(1-progress)*35}px) scale(${phrasePulse})`,pointerEvents:"none"}}>
    <svg viewBox="0 0 330 250" width="100%" height="82%" fill="none" aria-label={titles[motif]}>
      {motif === "radar" && <g transform="translate(165 125)">
        {[42,76,108].map(radius=><circle key={radius} r={radius} stroke={accent} strokeWidth="4" strokeOpacity=".62"/>)}
        <g transform={`rotate(${frame * 2.4})`}><path d="M0 0L0 -108A108 108 0 0 1 76 -76Z" fill={accent} fillOpacity=".22"/><path d="M0 0V-108" stroke={accent} strokeWidth="5" strokeLinecap="round"/></g>
        {[[25,-55],[-62,18],[68,34],[-18,82]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===1?8:6} fill={i%2?"#ffc777":accent} opacity={.7+.3*Math.sin(frame/8+i)}/>)}
        <path d="M0 -18L12 20L0 12L-12 20Z" fill="#ffc777" stroke="#071522" strokeWidth="2" transform={`translate(46 -10) rotate(34)`}/>
      </g>}
      {motif === "time" && <g transform="translate(165 120)"><circle r="91" stroke={accent} strokeWidth="9"/><circle r="7" fill={accent}/><path d="M0 0V-57 M0 0L48 28" stroke="#fff" strokeWidth="10" strokeLinecap="round"/>{[0,1,2,3,4,5,6,7].map(i=><circle key={i} cx={Math.cos(i*Math.PI/4)*72} cy={Math.sin(i*Math.PI/4)*72} r="4" fill={accent}/>)}</g>}
      {motif === "question" && <g><path d="M72 55Q72 25 110 25H225Q260 25 260 62V130Q260 165 225 165H150L105 205V165H110Q72 165 72 130Z" fill={accent} fillOpacity=".16" stroke={accent} strokeWidth="8"/><text x="166" y="133" textAnchor="middle" fontSize="105" fontWeight="900" fill="#fff">؟</text></g>}
      {motif === "book" && <g stroke={accent} strokeWidth="8" strokeLinejoin="round"><path d="M35 62Q100 42 160 75V213Q95 180 35 202Z" fill={accent} fillOpacity=".18"/><path d="M295 62Q230 42 170 75V213Q235 180 295 202Z" fill={accent} fillOpacity=".18"/><path d="M165 75V215"/><path d="M58 105Q105 92 137 110 M58 140Q105 127 137 145 M193 110Q230 92 272 105 M193 145Q230 127 272 140" strokeWidth="5"/></g>}
      {motif === "priority" && <g>{[0,1,2].map(i=><g key={i} transform={`translate(35 ${45+i*58})`}><rect width={260-i*45} height="38" rx="12" fill={accent} fillOpacity={.2+i*.15} stroke={accent} strokeWidth="5"/><circle cx="22" cy="19" r="8" fill={accent}/></g>)}</g>}
      {motif === "sleep" && <g><path d="M205 35A93 93 0 1 0 292 174A77 77 0 0 1 205 35Z" fill={accent} fillOpacity=".85"/><path d="M35 210H295 M75 210V165H255V210" stroke="#fff" strokeWidth="8" strokeLinecap="round"/><path d="M94 165Q165 120 236 165" stroke="#fff" strokeWidth="8" fill="none"/></g>}
      {motif === "path" && <g stroke={accent} strokeWidth="8" strokeLinecap="round"><path d="M45 190Q95 35 165 120T285 48" strokeDasharray="13 15"/>{[[45,190],[165,120],[285,48]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="19" fill={accent} stroke="#071522" strokeWidth="5"/>)}</g>}
      {motif === "speech" && <g><path d="M30 45H215Q250 45 250 80V145Q250 180 215 180H100L55 215V180H65Q30 180 30 145Z" fill={accent} fillOpacity=".18" stroke={accent} strokeWidth="8"/><path d="M105 90H220 M105 125H195" stroke="#fff" strokeWidth="9" strokeLinecap="round"/></g>}
      {motif === "focus" && <g><circle cx="165" cy="125" r="95" stroke={accent} strokeWidth="8" strokeDasharray="14 12"/><circle cx="165" cy="125" r="55" stroke="#fff" strokeWidth="7"/><circle cx="165" cy="125" r="17" fill={accent}/></g>}
    </svg>
    <div dir="rtl" style={{fontFamily:PERSIAN_FONT_FAMILY,textAlign:"center",fontSize:25,fontWeight:800,color:"#fff",textShadow:"0 3px 12px #000"}}>{titles[motif]}</div>
  </div>;
};
