/// <reference lib="webworker" />

import { createEmotionVector } from "@/src/features/emotion/domain/blend";
import { heuristicEmotionVector } from "@/src/features/emotion/domain/heuristics";
import type {
  EmotionId,
  EmotionVector,
  LocalWorkerRequest,
  LocalWorkerResponse,
} from "@/src/features/emotion/domain/types";

const emotionLabelMap: Record<string, EmotionId> = {
  joy: "joy",
  sadness: "sadness",
  anger: "anger",
  fear: "fear",
  surprise: "surprise",
  neutral: "neutral",
  disgust: "anger",
  love: "joy",
};

type ClassifierFn = (
  text: string,
  options?: {
    topk?: number;
  },
) => Promise<Array<{ label: string; score: number }> | { label: string; score: number }>;

let classifierPromise: Promise<ClassifierFn> | null = null;

const loadClassifier = async (): Promise<ClassifierFn> => {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const transformers = await import("@huggingface/transformers");
      const { env, pipeline } = transformers;

      env.allowLocalModels = false;
      env.useBrowserCache = true;

      const classifier = await pipeline(
        "text-classification",
        "j-hartmann/emotion-english-distilroberta-base",
      );

      return classifier as unknown as ClassifierFn;
    })();
  }

  return await classifierPromise;
};

const toEmotionVector = (predictions: Array<{ label: string; score: number }>): EmotionVector => {
  const weights: Partial<Record<EmotionId, number>> = {};

  for (const prediction of predictions) {
    const mapped = emotionLabelMap[prediction.label.toLowerCase()];
    if (!mapped) {
      continue;
    }

    weights[mapped] = (weights[mapped] ?? 0) + prediction.score;
  }

  return createEmotionVector(weights, 0.76);
};

const analyzeLocally = async (text: string): Promise<EmotionVector> => {
  try {
    const classifier = await loadClassifier();
    const raw = await classifier(text, { topk: 6 });
    const predictions = Array.isArray(raw) ? raw : [raw];
    return toEmotionVector(predictions);
  } catch {
    return heuristicEmotionVector(text);
  }
};

self.onmessage = async (event: MessageEvent<LocalWorkerRequest>) => {
  const payload = event.data;
  if (payload.type !== "analyze") {
    return;
  }

  let message: LocalWorkerResponse;
  try {
    const vector = await analyzeLocally(payload.text);
    message = {
      requestId: payload.requestId,
      ok: true,
      vector,
    };
  } catch (error) {
    message = {
      requestId: payload.requestId,
      ok: false,
      error: error instanceof Error ? error.message : "Local inference failed.",
    };
  }

  self.postMessage(message);
};
