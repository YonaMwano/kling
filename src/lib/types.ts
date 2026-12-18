export interface Scene {
  id: number;
  description: string;
  dialogue: string;
  duration: number; // seconds
  camera: "front" | "side" | "top" | "close" | "wide";
  characterAction: "idle" | "walk" | "jump" | "wave" | "look" | "point";
  soundCue?: "whoosh" | "pop" | "impact" | "sparkle" | "footsteps";
  background:
    | "town"
    | "park"
    | "street"
    | "room"
    | "sky"
    | "school"
    | "obby"
    | "beach"
    | "castle";
}

export interface ScriptResult {
  title: string;
  fullScript: string;
  scenes: Scene[];
  totalDuration: number;
}

export interface CaptionSegment {
  start: number;
  end: number;
  text: string;
}

export interface CompositionData {
  title: string;
  scenes: Scene[];
  audioUrl: string;
  captions: CaptionSegment[];
  totalDuration: number;
  fps: number;
}
