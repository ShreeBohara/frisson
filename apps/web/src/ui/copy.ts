import type { EmotionId, EmotionSource, QualityTier } from "@/src/features/emotion/domain/types";

export type UICopy = {
  brandLine: string;
  metadataTitle: string;
  metadataDescription: string;
  canvasFallback: string;
  input: {
    srLabel: string;
    ariaLabel: string;
    placeholder: string;
    advancedOpenLabel: string;
    advancedClosedLabel: string;
    clearButton: string;
    submitButtonIdle: string;
    submitButtonBusy: string;
  };
  advanced: {
    panelAriaLabel: string;
    qualityLabel: string;
    reducedMotionLabel: string;
    presetsLegend: string;
  };
  history: {
    regionLabel: string;
    emptyState: string;
    revisitPrefix: string;
  };
};

export const emotionLabelMap: Record<EmotionId, string> = {
  joy: "Joy",
  sadness: "Sadness",
  anger: "Anger",
  fear: "Fear",
  surprise: "Surprise",
  neutral: "Neutral",
};

export const sourceLabelMap: Record<EmotionSource, string> = {
  openai: "Cloud AI",
  local: "On-device",
  heuristic: "Quick estimate",
};

export const qualityLabelMap: Record<QualityTier, string> = {
  ultra: "Ultra",
  high: "High",
  balanced: "Balanced",
  low: "Low",
};

export const uiCopy: UICopy = {
  brandLine: "Frisson · Emotion Studio",
  metadataTitle: "Frisson · Emotion Studio",
  metadataDescription:
    "A cinematic interface where language maps emotion into a living atmosphere.",
  canvasFallback: "Initializing scene...",
  input: {
    srLabel: "Describe how you feel",
    ariaLabel: "Emotion text input",
    placeholder: "Describe your state. Press Enter to map.",
    advancedOpenLabel: "Hide Advanced",
    advancedClosedLabel: "Advanced",
    clearButton: "Reset",
    submitButtonIdle: "Map",
    submitButtonBusy: "Mapping...",
  },
  advanced: {
    panelAriaLabel: "Advanced settings",
    qualityLabel: "Render quality",
    reducedMotionLabel: "Reduce motion",
    presetsLegend: "Emotion presets",
  },
  history: {
    regionLabel: "Emotion history",
    emptyState: "No entries yet. Map a line to begin.",
    revisitPrefix: "Revisit",
  },
};

export const formatEmotionLabel = (emotion: EmotionId): string => emotionLabelMap[emotion];

export const formatStatusMeta = (source: EmotionSource, latencyMs: number): string => {
  const roundedLatency = Math.max(0, Math.round(latencyMs));
  return `${sourceLabelMap[source]} in ${roundedLatency} ms`;
};
