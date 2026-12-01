import type {VisualDirectorDocument, VisualLayerKind} from "./types";

const supportedLayerKinds: VisualLayerKind[] = [
  "environment", "subject", "semantic-object", "typography", "atmosphere",
];

export function validateVisualDirection(doc: VisualDirectorDocument): string[] {
  const errors: string[] = [];
  if (doc.schemaVersion !== 1) errors.push("نسخه سند Visual Director نامعتبر است.");
  if (!Number.isInteger(doc.durationSeconds) || doc.durationSeconds <= 0) errors.push("مدت کل باید عدد صحیح مثبت باشد.");
  if (doc.fps !== 30) errors.push("نرخ فریم فعلاً باید ۳۰ باشد.");
  if (!doc.artDirection.environmentId) errors.push("شناسه فضای گرافیکی باید مشخص باشد.");

  let cursor = 0;
  for (const scene of doc.scenes ?? []) {
    if (scene.startSecond !== cursor) errors.push(scene.id + ": زمان‌بندی صحنه‌ها پیوسته نیست.");
    if (!Number.isInteger(scene.durationSeconds) || scene.durationSeconds < 1) errors.push(scene.id + ": مدت صحنه نامعتبر است.");
    if (!scene.semanticAnchor?.trim() || !scene.narrationCue?.trim() || !scene.action?.trim() || !scene.camera?.trim()) {
      errors.push(scene.id + ": اتصال معنا، نریشن، کنش یا دوربین ناقص است.");
    }

    const layers = scene.layers ?? [];
    const layerIds = layers.map(layer => layer.id);
    if (new Set(layerIds).size !== layerIds.length) errors.push(scene.id + ": شناسه لایه‌ها باید یکتا باشند.");
    for (const kind of supportedLayerKinds) {
      if (layers.filter(layer => layer.kind === kind).length > 1) {
        errors.push(scene.id + ": در حال حاضر فقط یک لایه از نوع " + kind + " پشتیبانی می‌شود.");
      }
    }
    if (!layers.some(layer => layer.kind === "environment")) errors.push(scene.id + ": لایه محیط وجود ندارد.");
    if (!layers.some(layer => layer.kind === "subject")) errors.push(scene.id + ": لایه سوژه وجود ندارد.");
    if (!layers.some(layer => layer.kind === "semantic-object")) errors.push(scene.id + ": لایه حامل مفهوم وجود ندارد.");
    if (scene.onScreenText.length > 0 && !layers.some(layer => layer.kind === "typography")) {
      errors.push(scene.id + ": لایه تایپوگرافی برای متن روی تصویر وجود ندارد.");
    }
    if (!scene.transitionIn?.trim()) errors.push(scene.id + ": توضیح ترنزیشن ورود خالی است.");
    if (!scene.transitionOut?.trim()) errors.push(scene.id + ": توضیح ترنزیشن خروج خالی است.");
    if (scene.environmentId !== doc.artDirection.environmentId) errors.push(scene.id + ": شناسه محیط با محیط تعریف‌شده مغایر است.");

    cursor += Number.isInteger(scene.durationSeconds) && scene.durationSeconds > 0 ? scene.durationSeconds : 0;
  }
  if (cursor !== doc.durationSeconds) errors.push("مجموع زمان صحنه‌ها با زمان کل برابر نیست.");
  if (new Set((doc.scenes ?? []).map(scene => scene.style)).size < 3) errors.push("حداقل سه سبک غالب متفاوت در کل ویدیو لازم است.");
  if (!doc.scenes?.length) errors.push("سند هیچ صحنه‌ای ندارد.");
  return errors;
}
