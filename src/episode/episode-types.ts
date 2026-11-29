/** Data contract for future scenario-driven NOVA episodes. */
export type NovaLocationKind =
  | "forest" | "desert" | "city" | "interior" | "coast"
  | "snow" | "historical" | "space" | "underwater" | "custom";

export type NovaAction =
  | "idle" | "walk" | "run" | "turn" | "look" | "reach" | "grab"
  | "hold" | "lift" | "sit" | "stand" | "stumble" | "fall"
  | "recover" | "point" | "react";

export type NovaShot =
  | "wide" | "full" | "medium" | "close" | "two-shot"
  | "tracking" | "push-in" | "pan" | "tilt";

export type NovaDialogueLine = {
  id: string;
  speakerId: string;
  text: string;
  startFrame: number;
  endFrame: number;
};

export type NovaCharacterTrack = {
  characterId: string;
  start: { x: number; y: number; facing: "left" | "right" };
  actions: Array<{
    action: NovaAction;
    startFrame: number;
    durationFrames: number;
    target?: { x: number; y: number };
    propId?: string;
  }>;
  expressions?: Array<{
    expression: "neutral" | "happy" | "sad" | "angry" | "surprised" | "worried";
    startFrame: number;
    durationFrames: number;
  }>;
};

export type NovaScene = {
  id: string;
  location: { kind: NovaLocationKind; name: string; visualDescription: string };
  durationFrames: number;
  environment: {
    palette: string[];
    timeOfDay?: "dawn" | "day" | "sunset" | "night";
    atmosphere?: string[];
  };
  camera: Array<{
    shot: NovaShot;
    startFrame: number;
    durationFrames: number;
    focusCharacterId?: string;
    movement?: "static" | "track" | "pan" | "tilt" | "push-in" | "pull-out";
  }>;
  cast: NovaCharacterTrack[];
  props: Array<{ id: string; kind: string; x: number; y: number }>;
  dialogue: NovaDialogueLine[];
  soundEffects: Array<{ id: string; kind: string; frame: number; gain?: number }>;
  ambience?: string;
  /** Empty by default. Text is never inferred from dialogue. */
  onScreenText: Array<{ text: string; startFrame: number; durationFrames: number }>;
};

export type NovaEpisodeData = {
  schemaVersion: 1;
  id: string;
  title: string;
  topic: string;
  language: "fa-IR";
  fps: 30;
  width: 1080;
  height: 1920;
  audio: { provider: "elevenlabs"; backgroundMusic: false };
  scenes: NovaScene[];
};
