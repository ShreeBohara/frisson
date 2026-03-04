export const emotionIds = ["joy", "sadness", "anger", "fear", "surprise", "neutral"] as const;

export type EmotionId = (typeof emotionIds)[number];

export type EmotionWeights = Record<EmotionId, number>;

export type EmotionSource = "openai" | "local" | "heuristic";

export type QualityTier = "ultra" | "high" | "balanced" | "low";

export type DirectionBias = [number, number, number];

export type WorldParams = {
  orb: {
    scale: number;
    displacement: number;
    pulseHz: number;
    hueShift: number;
  };
  particles: {
    count: number;
    speed: number;
    turbulence: number;
    directionBias: DirectionBias;
  };
  postFx: {
    bloom: number;
    aberration: number;
    vignette: number;
    grain: number;
  };
  camera: {
    wobble: number;
    distance: number;
    fov: number;
  };
  palette: {
    bgA: string;
    bgB: string;
    accent: string;
  };
};

export type EmotionVector = {
  primary: EmotionId;
  secondary?: EmotionId;
  confidence: number;
  weights: EmotionWeights;
  valence: number;
  arousal: number;
};

export type AnalyzeEmotionRequest = {
  text: string;
  mode?: "auto" | "cloud" | "local";
  locale?: string;
};

export type AnalyzeEmotionResponse = {
  vector: EmotionVector;
  source: EmotionSource;
  latencyMs: number;
  requestId: string;
};

export type EmotionHistoryItem = AnalyzeEmotionResponse & {
  id: string;
  text: string;
  createdAt: number;
};

export type LocalWorkerRequest = {
  type: "analyze";
  requestId: number;
  text: string;
};

export type LocalWorkerResponse = {
  requestId: number;
  ok: boolean;
  vector?: EmotionVector;
  error?: string;
};
