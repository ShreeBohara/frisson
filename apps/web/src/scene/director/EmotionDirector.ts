import {
  interpolateWorldParams,
  isFiniteWorldParams,
  lerp,
  normalizeWeights,
} from "@/src/features/emotion/domain/blend";
import { emotionPresets } from "@/src/features/emotion/domain/presets";
import type {
  EmotionId,
  EmotionVector,
  QualityTier,
  WorldParams,
} from "@/src/features/emotion/domain/types";

const qualityParticleScale: Record<QualityTier, number> = {
  ultra: 1,
  high: 0.86,
  balanced: 0.62,
  low: 0.4,
};

const qualityPostFxScale: Record<QualityTier, number> = {
  ultra: 1,
  high: 0.92,
  balanced: 0.78,
  low: 0.52,
};

const hexToRgb = (hex: string): [number, number, number] => {
  const normalized = hex.replace("#", "");
  const input =
    normalized.length === 3
      ? normalized
          .split("")
          .map((value) => `${value}${value}`)
          .join("")
      : normalized;

  const int = Number.parseInt(input, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
};

const rgbToHex = ([r, g, b]: [number, number, number]): string =>
  `#${[r, g, b]
    .map((value) =>
      Math.round(Math.max(0, Math.min(255, value)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const weightedColor = (
  weights: Record<EmotionId, number>,
  key: keyof WorldParams["palette"],
): string => {
  let red = 0;
  let green = 0;
  let blue = 0;

  for (const emotion of Object.keys(weights) as EmotionId[]) {
    const [r, g, b] = hexToRgb(emotionPresets[emotion].palette[key]);
    const weight = weights[emotion];
    red += r * weight;
    green += g * weight;
    blue += b * weight;
  }

  return rgbToHex([red, green, blue]);
};

const weightedNumber = (
  weights: Record<EmotionId, number>,
  selector: (emotion: EmotionId) => number,
): number => {
  let total = 0;
  for (const emotion of Object.keys(weights) as EmotionId[]) {
    total += selector(emotion) * weights[emotion];
  }
  return total;
};

const weightedDirectionBias = (weights: Record<EmotionId, number>): [number, number, number] => {
  const result: [number, number, number] = [0, 0, 0];
  for (const emotion of Object.keys(weights) as EmotionId[]) {
    const weight = weights[emotion];
    const direction = emotionPresets[emotion].particles.directionBias;
    result[0] += direction[0] * weight;
    result[1] += direction[1] * weight;
    result[2] += direction[2] * weight;
  }
  return result;
};

export const resolveWorldParams = (
  vector: EmotionVector,
  qualityTier: QualityTier,
  reducedMotion = false,
  isIdle = false,
): WorldParams => {
  const weights = normalizeWeights(vector.weights, vector.primary);

  const params: WorldParams = {
    orb: {
      scale: weightedNumber(weights, (emotion) => emotionPresets[emotion].orb.scale),
      displacement: weightedNumber(weights, (emotion) => emotionPresets[emotion].orb.displacement),
      pulseHz: weightedNumber(weights, (emotion) => emotionPresets[emotion].orb.pulseHz),
      hueShift: weightedNumber(weights, (emotion) => emotionPresets[emotion].orb.hueShift),
    },
    particles: {
      count: weightedNumber(weights, (emotion) => emotionPresets[emotion].particles.count),
      speed: weightedNumber(weights, (emotion) => emotionPresets[emotion].particles.speed),
      turbulence: weightedNumber(
        weights,
        (emotion) => emotionPresets[emotion].particles.turbulence,
      ),
      directionBias: weightedDirectionBias(weights),
    },
    postFx: {
      bloom: weightedNumber(weights, (emotion) => emotionPresets[emotion].postFx.bloom),
      aberration: weightedNumber(weights, (emotion) => emotionPresets[emotion].postFx.aberration),
      vignette: weightedNumber(weights, (emotion) => emotionPresets[emotion].postFx.vignette),
      grain: weightedNumber(weights, (emotion) => emotionPresets[emotion].postFx.grain),
    },
    camera: {
      wobble: weightedNumber(weights, (emotion) => emotionPresets[emotion].camera.wobble),
      distance: weightedNumber(weights, (emotion) => emotionPresets[emotion].camera.distance),
      fov: weightedNumber(weights, (emotion) => emotionPresets[emotion].camera.fov),
    },
    palette: {
      bgA: weightedColor(weights, "bgA"),
      bgB: weightedColor(weights, "bgB"),
      accent: weightedColor(weights, "accent"),
    },
  };

  const particleScale = qualityParticleScale[qualityTier];
  const postFxScale = qualityPostFxScale[qualityTier];

  params.particles.count = Math.max(800, Math.round(params.particles.count * particleScale));
  params.particles.speed *= lerp(0.85, 1, particleScale);
  params.postFx.bloom *= postFxScale;
  params.postFx.aberration *= postFxScale;
  params.postFx.grain *= postFxScale;

  if (reducedMotion) {
    params.orb.displacement *= 0.55;
    params.orb.pulseHz *= 0.6;
    params.camera.wobble *= 0.28;
    params.particles.speed *= 0.7;
    params.particles.turbulence *= 0.6;
    params.postFx.aberration *= 0.25;
    params.postFx.grain *= 0.4;
  }

  if (isIdle) {
    const idlePreset = emotionPresets.neutral;
    const idleBlend = 0.45;
    const blended = interpolateWorldParams(params, idlePreset, idleBlend);
    return isFiniteWorldParams(blended) ? blended : emotionPresets.neutral;
  }

  return isFiniteWorldParams(params) ? params : emotionPresets.neutral;
};

export const stepWorldParams = (
  current: WorldParams,
  target: WorldParams,
  delta: number,
  damping = 5,
): WorldParams => {
  const t = 1 - Math.exp(-Math.max(0.001, delta) * damping);
  return interpolateWorldParams(current, target, t);
};

export const suggestQualityTier = (averageFps: number, currentTier: QualityTier): QualityTier => {
  if (averageFps < 26) {
    return "low";
  }

  if (averageFps < 40) {
    return "balanced";
  }

  if (averageFps > 58 && currentTier !== "ultra") {
    return "high";
  }

  return currentTier;
};
