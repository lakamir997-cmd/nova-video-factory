import type {ScenarioBrief, ScenarioDocument, ScenarioBeat, ContentFormat, VisualStyle, BeatRole} from "./types";
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const clean = (value: string) => value.trim().replace(/\\s+/g, " ");
function inferFormat(brief: ScenarioBrief): ContentFormat {
  if (brief.format) return brief.format;
  if (/چطور|چگونه|آموزش|یاد بگیر|روش|ترفند/.test(brief.topic)) return "educational";
  if (/اشتباه|چرا|چیست|تفاوت|مقایسه/.test(brief.topic)) return "explainer";
  return "educational";
}
function chooseStyles(role: BeatRole, format: ContentFormat, index: number): VisualStyle[] {
  const pool: Record<BeatRole, VisualStyle[]> = {
    hook: ["kinetic-type", "geometric-motion", "cinematic-metaphor"],
    problem: ["cinematic-metaphor", "paper-cutout", "flat-illustration"],
    insight: ["isometric-infographic", "kinetic-type", "flat-illustration"],
    demonstration: ["ui-motion", "flat-illustration", "paper-cutout"],
    takeaway: ["kinetic-type", "isometric-infographic", "geometric-motion"],
    cta: ["kinetic-type", "ui-motion", "geometric-motion"],
  };
  const chosen = pool[role].slice(0, role === "hook" || role === "demonstration" ? 3 : 2);
  if (format === "story" && role === "problem") chosen[0] = "cinematic-metaphor";
  if (index % 2 === 1) chosen.reverse();
  return chosen;
}
function makeNarration(role: BeatRole, topic: string, point?: string): string {
  switch (role) {
    case "hook": return "تا حالا به این فکر کردی که " + topic + " چقدر می‌تونه ساده‌تر و هوشمندانه‌تر باشه؟";
    case "problem": return "مشکل اینجاست که معمولاً بدون برنامه سراغش می‌ریم؛ و همین باعث می‌شه نتیجه‌ای که می‌خوایم نگیریم.";
    case "insight": return point ? "نکته مهم اول اینه: " + point : "راه بهتر اینه که موضوع رو به چند قدم روشن و قابل اجرا تقسیم کنیم.";
    case "demonstration": return point ? "حالا این نکته رو در عمل ببین: " + point : "بیا یک نمونه ساده رو با هم مرور کنیم تا روش کاملاً روشن بشه.";
    case "takeaway": return "پس یادت بمونه: به‌جای انجام دادن همه‌چیز، روی قدم درست بعدی تمرکز کن.";
    case "cta": return "اگر این روش به دردت خورد، ذخیره‌اش کن و برای کسی بفرست که بهش نیاز داره.";
  }
}
function visualFor(role: BeatRole, topic: string): [string, string, string] {
  const map: Record<BeatRole, [string, string, string]> = {
    hook: ["یک استعاره بصری غیرمنتظره برای موضوع «" + topic + "»؛ تصویر قبل از نوشته مفهوم را منتقل کند.", "عنصر اصلی وارد قاب شود، مکث کند و سپس با ضرباهنگ روایت تغییر شکل دهد.", "شروع با نمای نزدیک و عقب‌کشیدن دوربین برای آشکار شدن کل ایده"],
    problem: ["نمایش آشفتگی یا مانع واقعی مخاطب، بدون استفاده از کارت‌های تزئینی تکراری.", "اجزا روی هم انباشته شوند و یک مانع بصری قابل فهم بسازند.", "حرکت جانبی کوتاه و سپس توقف روی مانع"],
    insight: ["یک مفهوم انتزاعی به نمودار یا استعاره سه‌بعدی ساده و قابل فهم تبدیل شود.", "اجزا با ترتیب علت و معلولی ساخته و به هم متصل شوند.", "حرکت از نمای کلی به جزئیات کلیدی"],
    demonstration: ["اجرای یک مثال واقعی با اشیای مرتبط یا رابط کاربری بازسازی‌شده؛ نه پنل‌های عمومی.", "مراحل به ترتیب انجام شوند و نتیجه هر مرحله دیده شود.", "تعقیب حرکت دست یا عنصر اصلی با کات روی عمل"],
    takeaway: ["سه نکته کلیدی به شکل عناصر تصویری ماندگار جمع‌بندی شوند.", "عناصر پراکنده به یک ترکیب واحد و منظم تبدیل شوند.", "حرکت رو به جلو و تثبیت روی نتیجه"],
    cta: ["پایان‌بندی با یک تصویر قوی و یک دعوت کوتاه؛ بدون شلوغی.", "عنصر اصلی به نشانه بصری برند تبدیل و آرام از قاب خارج شود.", "پوش‌این کوتاه و خروج تمیز"],
  };
  return map[role];
}
export function planScenario(brief: ScenarioBrief): ScenarioDocument {
  const topic = clean(brief.topic || "");
  if (topic.length < 4) throw new Error("موضوع باید حداقل ۴ نویسه داشته باشد.");
  const duration = clamp(Math.round(brief.durationSeconds ?? 45), 20, 90);
  const format = inferFormat(brief);
  const points = (brief.keyPoints ?? []).map(clean).filter(Boolean);
  const audience = clean(brief.audience ?? "مخاطب عمومی فارسی‌زبان");
  const objective = clean(brief.objective ?? ("آموزش کاربردی درباره " + topic));
  const roles: BeatRole[] = ["hook", "problem", "insight", "demonstration", "takeaway", "cta"];
  const weights = [0.12, 0.16, 0.19, 0.27, 0.16, 0.10];
  let cursor = 0;
  const beats: ScenarioBeat[] = roles.map((role, index) => {
    const startSecond = cursor;
    const durationSeconds = index === roles.length - 1 ? duration - cursor : Math.round(duration * weights[index]);
    cursor += durationSeconds;
    const point = points[index === 2 ? 0 : index === 3 ? 1 : index === 4 ? 2 : -1];
    const [visualConcept, subjectAction, camera] = visualFor(role, topic);
    const purpose: Record<BeatRole, string> = {
      hook: "جلب توجه در ثانیه‌های اول با یک سؤال یا تصویر غیرمنتظره",
      problem: "ساختن ارتباط با مسئله واقعی مخاطب",
      insight: "ارائه ایده مرکزی و دلیل اهمیت آن",
      demonstration: "تبدیل حرف به نمایش و مثال قابل مشاهده",
      takeaway: "تثبیت نکته‌های قابل اجرا",
      cta: "پایان روشن و دعوت متناسب",
    };
    return {
      id: "beat-" + String(index + 1).padStart(2, "0"), role, startSecond, durationSeconds,
      purpose: purpose[role], narration: makeNarration(role, topic, point),
      visualConcept, subjectAction, camera, visualStyles: chooseStyles(role, format, index),
      transitionOut: index === roles.length - 1 ? "پایان تمیز با مکث کوتاه" : "ترنزیشن حرکتی بر اساس جهت حرکت عنصر اصلی؛ بدون فلش یا افکت تصادفی",
      soundDesign: "افکت محیطی و تأکید صوتی هم‌زمان با کنش؛ بدون موسیقی پس‌زمینه مگر آنکه صریحاً درخواست شود.",
      onScreenText: role === "hook" ? [topic] : role === "cta" ? [brief.callToAction ?? "ذخیره کن و به اشتراک بگذار"] : point ? [point] : [],
    };
  });
  const tone = brief.tone ?? "friendly";
  return {
    schemaVersion: 1, title: topic, topic, format, audience, objective, durationSeconds: duration,
    creativePremise: "یک روایت تصویری درباره «" + topic + "» که از مسئله مخاطب شروع می‌شود، ایده را با یک نمایش ملموس توضیح می‌دهد و با یک اقدام مشخص تمام می‌شود.",
    voice: {
      language: "fa-IR", accent: "iranian-persian",
      delivery: tone === "serious" ? "serious" : tone === "warm" ? "calm" : tone === "energetic" ? "energetic" : "conversational",
      pace: "natural",
      notes: [
        "فارسی معیار رایج ایران؛ از لهجه غیرایرانی و ادای اغراق‌آمیز کلمات پرهیز شود.",
        "جمله‌ها کوتاه و گفتاریِ طبیعی باشند؛ نه ترجمه تحت‌اللفظی و نه لحن کتابی.",
        "مکث کوتاه بعد از سؤال‌ها و تأکید روی واژه‌های کلیدی؛ سرعت یکنواخت و رباتی نباشد.",
        "پیش از تولید نهایی، نمونه صوتی کوتاه برای تأیید کیفیت گوینده بررسی شود.",
      ],
    },
    beats,
    editorialNotes: [
      "هر صحنه باید یک کنش تصویری قابل توصیف داشته باشد؛ تزئینات متحرک جای ایده را نمی‌گیرند.",
      "حداقل سه زبان بصری مرتبط در کل ویدیو استفاده شود؛ سبک‌ها تصادفی و بی‌دلیل عوض نشوند.",
      "از تکرار کارت شیشه‌ای، نوار پیشرفت و تیتر شناور به‌عنوان راه‌حل پیش‌فرض خودداری شود.",
      "هر ادعای آموزشی باید به نکته ورودی یا منبع معتبر متصل باشد؛ در نبود منبع، ادعا نساز.",
      "متن روی تصویر کوتاه باشد و با نریشن کلمه‌به‌کلمه تکرار نشود.",
    ],
    factualGuardrails: [
      ...(brief.sourceFacts ?? []).map(clean),
      "هیچ آمار، نقل‌قول، وعده یا ادعای تخصصی بدون منبع ورودی اضافه نشود.",
      "اگر keyPoints یا sourceFacts خالی است، خروجی صرفاً طرح اولیه خلاقانه است و نیاز به بازبینی محتوایی دارد.",
    ],
  };
}
