import {
  type EmotionId,
  type EmotionVector,
  type EmotionWeights,
  emotionIds,
  type WorldParams,
} from "@/src/features/emotion/domain/types";

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, t: number): number =>
  from + (to - from) * clamp01(t);

const normalizeSafe = (value: number): number => (Number.isFinite(value) && value > 0 ? value : 0);

export const normalizeWeights = (
  partial: Partial<Record<EmotionId, number>>,
  fallback: EmotionId = "neutral",
): EmotionWeights => {
  const weights = emotionIds.reduce((acc, key) => {
    acc[key] = normalizeSafe(partial[key] ?? 0);
    return acc;
  }, {} as EmotionWeights);

  const total = emotionIds.reduce((sum, key) => sum + weights[key], 0);
  if (total <= 0) {
    return emotionIds.reduce((acc, key) => {
      acc[key] = key === fallback ? 1 : 0;
      return acc;
    }, {} as EmotionWeights);
  }

  return emotionIds.reduce((acc, key) => {
    acc[key] = weights[key] / total;
    return acc;
  }, {} as EmotionWeights);
};

export const derivePrimarySecondary = (
  weights: EmotionWeights,
): { primary: EmotionId; secondary?: EmotionId } => {
  const sorted = [...emotionIds]
    .map((emotion) => ({ emotion, weight: weights[emotion] }))
    .sort((a, b) => b.weight - a.weight);

  return {
    primary: sorted[0].emotion,
    secondary: sorted[1].weight > 0.12 ? sorted[1].emotion : undefined,
  };
};

const valenceMap: Record<EmotionId, number> = {
  joy: 0.95,
  sadness: -0.82,
  anger: -0.67,
  fear: -0.74,
  surprise: 0.22,
  neutral: 0,
};

const arousalMap: Record<EmotionId, number> = {
  joy: 0.82,
  sadness: 0.22,
  anger: 0.96,
  fear: 0.88,
  surprise: 0.91,
  neutral: 0.3,
};

export const weightsToAffect = (
  weights: EmotionWeights,
): Pick<EmotionVector, "valence" | "arousal"> => {
  const valence = emotionIds.reduce((sum, key) => sum + weights[key] * valenceMap[key], 0);
  const arousal = emotionIds.reduce((sum, key) => sum + weights[key] * arousalMap[key], 0);
  return {
    valence: clamp(valence, -1, 1),
    arousal: clamp01(arousal),
  };
};

export const createEmotionVector = (
  partialWeights: Partial<Record<EmotionId, number>>,
  confidence = 0.6,
): EmotionVector => {
  const weights = normalizeWeights(partialWeights);
  const dominant = derivePrimarySecondary(weights);
  const affect = weightsToAffect(weights);

  return {
    primary: dominant.primary,
    secondary: dominant.secondary,
    confidence: clamp01(confidence),
    weights,
    ...affect,
  };
};

export const blendEmotionVectors = (
  from: EmotionVector,
  to: EmotionVector,
  t: number,
): EmotionVector => {
  const progress = clamp01(t);
  const mixed = emotionIds.reduce((acc, key) => {
    acc[key] = lerp(from.weights[key], to.weights[key], progress);
    return acc;
  }, {} as EmotionWeights);

  return createEmotionVector(mixed, lerp(from.confidence, to.confidence, progress));
};

const lerpTuple3 = (
  from: [number, number, number],
  to: [number, number, number],
  t: number,
): [number, number, number] => [
  lerp(from[0], to[0], t),
  lerp(from[1], to[1], t),
  lerp(from[2], to[2], t),
];

export const interpolateWorldParams = (
  from: WorldParams,
  to: WorldParams,
  t: number,
): WorldParams => ({
  orb: {
    scale: lerp(from.orb.scale, to.orb.scale, t),
    displacement: lerp(from.orb.displacement, to.orb.displacement, t),
    pulseHz: lerp(from.orb.pulseHz, to.orb.pulseHz, t),
    hueShift: lerp(from.orb.hueShift, to.orb.hueShift, t),
  },
  particles: {
    count: Math.round(lerp(from.particles.count, to.particles.count, t)),
    speed: lerp(from.particles.speed, to.particles.speed, t),
    turbulence: lerp(from.particles.turbulence, to.particles.turbulence, t),
    directionBias: lerpTuple3(from.particles.directionBias, to.particles.directionBias, t),
  },
  postFx: {
    bloom: lerp(from.postFx.bloom, to.postFx.bloom, t),
    aberration: lerp(from.postFx.aberration, to.postFx.aberration, t),
    vignette: lerp(from.postFx.vignette, to.postFx.vignette, t),
    grain: lerp(from.postFx.grain, to.postFx.grain, t),
  },
  camera: {
    wobble: lerp(from.camera.wobble, to.camera.wobble, t),
    distance: lerp(from.camera.distance, to.camera.distance, t),
    fov: lerp(from.camera.fov, to.camera.fov, t),
  },
  palette: {
    bgA: t < 0.5 ? from.palette.bgA : to.palette.bgA,
    bgB: t < 0.5 ? from.palette.bgB : to.palette.bgB,
    accent: t < 0.5 ? from.palette.accent : to.palette.accent,
  },
});

export const isFiniteWorldParams = (params: WorldParams): boolean => {
  const values = [
    params.orb.scale,
    params.orb.displacement,
    params.orb.pulseHz,
    params.orb.hueShift,
    params.particles.count,
    params.particles.speed,
    params.particles.turbulence,
    ...params.particles.directionBias,
    params.postFx.bloom,
    params.postFx.aberration,
    params.postFx.vignette,
    params.postFx.grain,
    params.camera.wobble,
    params.camera.distance,
    params.camera.fov,
  ];

  return values.every((value) => Number.isFinite(value));
};
