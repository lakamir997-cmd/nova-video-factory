import type {ScenarioDocument, BeatRole, VisualStyle} from "./types";
const expectedRoles: BeatRole[] = ["hook", "problem", "insight", "demonstration", "takeaway", "cta"];
const allowedStyles = new Set<VisualStyle>(["kinetic-type", "flat-illustration", "ui-motion", "isometric-infographic", "paper-cutout", "cinematic-metaphor", "geometric-motion"]);
export function validateScenario(scenario: ScenarioDocument): string[] {
  const errors: string[] = [];
  if (!scenario.topic?.trim()) errors.push("موضوع خالی است.");
  if (!Number.isInteger(scenario.durationSeconds) || scenario.durationSeconds < 20 || scenario.durationSeconds > 90) errors.push("مدت ویدیو باید عدد صحیح بین ۲۰ تا ۹۰ ثانیه باشد.");
  if (!Array.isArray(scenario.beats) || scenario.beats.length !== expectedRoles.length) errors.push("سناریو باید دقیقاً شش ضرباهنگ روایی داشته باشد.");
  const beats = Array.isArray(scenario.beats) ? scenario.beats : [];
  let cursor = 0;
  beats.forEach((beat, index) => {
    if (beat.role !== expectedRoles[index]) errors.push(beat.id + ": ترتیب نقش روایی نادرست است؛ انتظار " + expectedRoles[index] + " می‌رفت.");
    if (!Number.isInteger(beat.startSecond) || beat.startSecond !== cursor) errors.push(beat.id + ": زمان شروع صحنه پیوسته یا معتبر نیست.");
    if (!Number.isInteger(beat.durationSeconds) || beat.durationSeconds <= 0) errors.push(beat.id + ": مدت باید عدد صحیح مثبت باشد.");
    if (!beat.narration?.trim()) errors.push(beat.id + ": نریشن خالی است.");
    if (!beat.visualConcept?.trim() || !beat.subjectAction?.trim() || !beat.camera?.trim()) errors.push(beat.id + ": دستور بصری، کنش سوژه یا دوربین ناقص است.");
    if (!Array.isArray(beat.visualStyles) || beat.visualStyles.length === 0) errors.push(beat.id + ": سبک بصری مشخص نشده است.");
    else beat.visualStyles.forEach(style => { if (!allowedStyles.has(style)) errors.push(beat.id + ": سبک بصری ناشناخته " + style); });
    cursor += Number.isInteger(beat.durationSeconds) && beat.durationSeconds > 0 ? beat.durationSeconds : 0;
  });
  if (cursor !== scenario.durationSeconds) errors.push("مجموع زمان صحنه‌ها (" + cursor + ") با زمان کل (" + scenario.durationSeconds + ") برابر نیست.");
  const styleCount = new Set(beats.flatMap(beat => Array.isArray(beat.visualStyles) ? beat.visualStyles : [])).size;
  if (styleCount < 3) errors.push("تنوع سبک بصری کمتر از سه سبک است.");
  if (scenario.voice?.language !== "fa-IR" || scenario.voice?.accent !== "iranian-persian") errors.push("جهت‌گیری گوینده باید فارسی معیار ایران باشد.");
  if (!["conversational", "energetic", "calm", "serious"].includes(scenario.voice?.delivery)) errors.push("نوع اجرای گوینده نامعتبر است.");
  if (!["measured", "natural", "brisk"].includes(scenario.voice?.pace)) errors.push("سرعت اجرای گوینده نامعتبر است.");
  return errors;
}
