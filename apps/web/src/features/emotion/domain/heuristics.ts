import { createEmotionVector } from "@/src/features/emotion/domain/blend";
import {
  type EmotionId,
  type EmotionVector,
  emotionIds,
} from "@/src/features/emotion/domain/types";

const lexicon: Record<EmotionId, string[]> = {
  joy: [
    "happy",
    "joy",
    "grateful",
    "excited",
    "celebrate",
    "love",
    "win",
    "awesome",
    "thrilled",
    "dream",
    "accepted",
  ],
  sadness: ["sad", "alone", "lonely", "miss", "cry", "loss", "empty", "down", "tired", "heavy"],
  anger: ["angry", "furious", "hate", "rage", "annoyed", "frustrated", "mad", "unfair", "stupid"],
  fear: ["scared", "afraid", "anxious", "nervous", "worried", "panic", "terrified", "unsafe"],
  surprise: ["wow", "unexpected", "surprised", "shocked", "suddenly", "no way", "omg", "what"],
  neutral: ["okay", "fine", "normal", "average", "routine", "steady"],
};

const tokenize = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export const heuristicEmotionVector = (text: string): EmotionVector => {
  const tokens = tokenize(text);
  const scores = emotionIds.reduce(
    (acc, emotion) => {
      acc[emotion] = emotion === "neutral" ? 0.8 : 0.2;
      return acc;
    },
    {} as Record<EmotionId, number>,
  );

  for (const emotion of emotionIds) {
    for (const keyword of lexicon[emotion]) {
      if (tokens.includes(keyword)) {
        scores[emotion] += 1.3;
      }
    }
  }

  const exclamationCount = (text.match(/!/g) || []).length;
  if (exclamationCount > 0) {
    scores.joy += exclamationCount * 0.15;
    scores.surprise += exclamationCount * 0.18;
  }

  const questionCount = (text.match(/\?/g) || []).length;
  if (questionCount > 0) {
    scores.fear += questionCount * 0.12;
    scores.surprise += questionCount * 0.1;
  }

  const confidence = Math.min(0.9, 0.45 + Math.min(tokens.length / 40, 0.3));
  return createEmotionVector(scores, confidence);
};
