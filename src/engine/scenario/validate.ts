import type {ScenarioDocument} from "./types";
export function validateScenario(scenario: ScenarioDocument): string[] {
  const errors: string[] = [];
  if (!scenario.topic.trim()) errors.push("موضوع خالی است.");
  if (scenario.beats.length < 4) errors.push("سناریو باید حداقل چهار ضرباهنگ روایی داشته باشد.");
  const total = scenario.beats.reduce((sum, beat) => sum + beat.durationSeconds, 0);
  if (total !== scenario.durationSeconds) errors.push("مجموع زمان صحنه‌ها (" + total + ") با زمان کل (" + scenario.durationSeconds + ") برابر نیست.");
  scenario.beats.forEach((beat, index) => {
    if (beat.durationSeconds <= 0) errors.push(beat.id + ": مدت باید مثبت باشد.");
    if (!beat.narration.trim()) errors.push(beat.id + ": نریشن خالی است.");
    if (!beat.visualConcept.trim() || !beat.subjectAction.trim()) errors.push(beat.id + ": دستور بصری یا کنش سوژه خالی است.");
    if (index > 0 && beat.startSecond !== scenario.beats[index - 1].startSecond + scenario.beats[index - 1].durationSeconds) {
      errors.push(beat.id + ": بین ضرباهنگ‌ها گسست زمانی وجود دارد.");
    }
  });
  const styleCount = new Set(scenario.beats.flatMap((beat) => beat.visualStyles)).size;
  if (styleCount < 3) errors.push("تنوع سبک بصری کمتر از سه سبک است.");
  if (scenario.voice.accent !== "iranian-persian") errors.push("جهت‌گیری لهجه گوینده باید فارسی ایران باشد.");
  return errors;
}
