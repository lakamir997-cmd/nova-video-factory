/** Contracts for NOVA's first scenario-writing engine. */
export type ContentFormat = "educational" | "explainer" | "listicle" | "story" | "promo";
export type AudienceLevel = "beginner" | "general" | "expert";
export type VisualStyle = "kinetic-type" | "flat-illustration" | "ui-motion" | "isometric-infographic" | "paper-cutout" | "cinematic-metaphor" | "geometric-motion";
export type BeatRole = "hook" | "problem" | "insight" | "demonstration" | "takeaway" | "cta";
export interface ScenarioBrief {
  topic: string; audience?: string; audienceLevel?: AudienceLevel; objective?: string;
  format?: ContentFormat; durationSeconds?: number; keyPoints?: string[];
  callToAction?: string; tone?: "friendly" | "energetic" | "serious" | "warm";
  sourceFacts?: string[];
}
export interface VoiceDirection {
  language: "fa-IR"; accent: "iranian-persian";
  delivery: "conversational" | "energetic" | "calm" | "serious";
  pace: "measured" | "natural" | "brisk"; notes: string[];
}
export interface ScenarioBeat {
  id: string; role: BeatRole; startSecond: number; durationSeconds: number;
  purpose: string; narration: string; visualConcept: string; subjectAction: string;
  camera: string; visualStyles: VisualStyle[]; transitionOut: string;
  soundDesign: string; onScreenText: string[];
}
export interface ScenarioDocument {
  schemaVersion: 1; title: string; topic: string; format: ContentFormat;
  audience: string; objective: string; durationSeconds: number;
  creativePremise: string; voice: VoiceDirection; beats: ScenarioBeat[];
  editorialNotes: string[]; factualGuardrails: string[];
}
