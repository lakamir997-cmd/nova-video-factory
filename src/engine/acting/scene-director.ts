import type {VisualScene} from "../visual-director/types";
import type {ActionKind} from "./action-clips";
import type {FaceExpression} from "../character/rig";
import type {GaitKind} from "../motion";

export interface SceneActingPlan {
  action: ActionKind;
  expression: FaceExpression;
  gait?: GaitKind;
  facing: "left" | "right";
  emphasis: "low" | "medium" | "high";
  reason: string;
}
export function deriveSceneActingPlan(scene: VisualScene): SceneActingPlan {
  const cue = [scene.action, scene.narrationCue, scene.semanticAnchor, ...scene.onScreenText].join(" ").toLowerCase();
  const urgent = /عجله|فوری|سریع|اضطراب|بحران|کمبود وقت|دیر/.test(cue);
  const calm = /آرام|استراحت|خواب|نفس|تأمل|تمرکز عمیق/.test(cue);
  const action: ActionKind =
    /خواب|استراحت|بنشین|نشسته/.test(cue) ? "sit" :
    /بلند شو|بلند شدن|بایست|ایستادن/.test(cue) ? "stand" :
    /اشاره|نشان بده|توضیح بده|معرفی/.test(cue) ? "point" :
    /بردار|گرفتن|بگیر|کتاب را باز/.test(cue) ? "grab" :
    /دست بده|سلام|خوش آمد/.test(cue) ? "wave" :
    /نگاه کن|نگران|مشکل|اضطراب|نمی دان|نمی‌دان/.test(cue) ? "look" :
    /واکنش|تعجب|ناگهان|شوکه/.test(cue) ? "react" :
    /حرکت کن|راه برو|وارد شو|جلو برو/.test(cue) ? "walk" :
    /بدو|فرار|عجله|فوری/.test(cue) ? "run" :
    scene.role === "hook" ? "look" :
    scene.role === "demonstration" ? "point" :
    scene.role === "cta" ? "wave" : "idle";
  const expression: FaceExpression =
    /نگران|اضطراب|مشکل|نمی دان|نمی‌دان/.test(cue) ? "worried" :
    /تعجب|ناگهان|شوکه|چی؟/.test(cue) ? "surprised" :
    /موفق|عالی|خوشحال|تبریک/.test(cue) ? "happy" :
    /خشم|عصبانی|اشتباه بزرگ/.test(cue) ? "angry" :
    calm ? "neutral" : scene.role === "cta" ? "happy" : "neutral";
  const gait = action === "run" ? "run" : action === "walk" ? "walk" : undefined;
  return {
    action, expression, gait,
    facing: /از راست به چپ|به سمت چپ|سمت چپ/.test(cue) ? "left" : "right",
    emphasis: urgent ? "high" : calm ? "low" : "medium",
    reason: `action=${action}; expression=${expression}; gait=${gait ?? "none"}`,
  };
}
