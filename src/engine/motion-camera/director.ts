import type {VisualScene} from "../visual-director/types";

export type CameraMove = "push-in" | "pull-out" | "pan-left" | "pan-right" | "follow" | "orbit" | "locked";
export type MotionPace = "calm" | "steady" | "urgent";

export interface MotionCameraPlan {
  cameraMove: CameraMove;
  pace: MotionPace;
  intensity: number;
  subjectMotion: "float" | "assemble" | "snap" | "settle" | "hold";
  reason: string;
}

const has = (text: string, patterns: RegExp) => patterns.test(text);

export function deriveMotionCameraPlan(scene: VisualScene): MotionCameraPlan {
  const cue = [scene.action, scene.camera, scene.narrationCue, scene.semanticAnchor].join(" ").toLowerCase();

  const urgent = has(cue, /عجله|فوری|سریع|اضطراب|بحران|کمبود وقت|دیر/);
  const calm = has(cue, /آرام|استراحت|خواب|نفس|تأمل|تمرکز عمیق/);
  const cameraMove: CameraMove =
    has(cue, /دنبال|تعقیب|همراه|حرکت سوژه|ردیابی/) ? "follow" :
    has(cue, /چرخش|مدار|دور سوژه|چرخیدن/) ? "orbit" :
    has(cue, /عقب|فاصله گرفتن|نمای باز|دور شدن/) ? "pull-out" :
    has(cue, /پن|حرکت افقی|از راست به چپ/) ? "pan-left" :
    has(cue, /از چپ به راست|حرکت به راست/) ? "pan-right" :
    has(cue, /نزدیک|تأکید|تأکید روی|زوم|فشار/) ? "push-in" :
    scene.role === "hook" || scene.role === "problem" ? "push-in" :
    scene.role === "insight" ? "pull-out" :
    scene.role === "demonstration" ? "follow" :
    scene.role === "cta" ? "push-in" : "locked";

  const subjectMotion: MotionCameraPlan["subjectMotion"] =
    urgent ? "snap" :
    has(cue, /ساخت|ترتیب|مرحله|گام|ظاهر|ورود|جمع کن|چیده/) || scene.role === "demonstration" ? "assemble" :
    calm ? "settle" :
    has(cue, /شناور|معلق|ابر|رؤیا|رویا/) ? "float" : "hold";

  return {
    cameraMove,
    pace: urgent ? "urgent" : calm ? "calm" : "steady",
    intensity: urgent ? 1 : calm ? 0.42 : 0.72,
    subjectMotion,
    reason: `role=${scene.role}; camera=${cameraMove}; pace=${urgent ? "urgent" : calm ? "calm" : "steady"}`,
  };
}
