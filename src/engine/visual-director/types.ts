import type {BeatRole, ScenarioDocument, VisualStyle} from "../scenario/types";

export type VisualLayerKind = "environment" | "subject" | "semantic-object" | "typography" | "atmosphere";
export type MotionKind = "reveal" | "transform" | "orbit" | "follow" | "assemble" | "settle" | "exit";
export interface VisualLayer {
  id: string;
  kind: VisualLayerKind;
  purpose: string;
  entrance: MotionKind;
  emphasis: "low" | "medium" | "high";
}
export interface VisualScene {
  id: string;
  role: BeatRole;
  startSecond: number;
  durationSeconds: number;
  style: VisualStyle;
  supportingStyles: VisualStyle[];
  environmentId: string;
  subjectId: string;
  semanticAnchor: string;
  narrationCue: string;
  action: string;
  camera: string;
  transitionIn: string;
  transitionOut: string;
  soundCue: string;
  onScreenText: string[];
  layers: VisualLayer[];
}
export interface ArtDirection {
  palette: {background: string; surface: string; primary: string; secondary: string; highlight: string};
  typography: {family: string; direction: "rtl"; hierarchy: "expressive"; maxLines: number};
  characterId: string;
  environmentId: string;
  continuityRules: string[];
}
export interface VisualDirectorDocument {
  schemaVersion: 1;
  sourceTitle: string;
  durationSeconds: number;
  fps: 30;
  artDirection: ArtDirection;
  scenes: VisualScene[];
  globalRules: string[];
}
export interface VisualDirectorInput {
  scenario: ScenarioDocument;
  characterId?: string;
  environmentId?: string;
}
