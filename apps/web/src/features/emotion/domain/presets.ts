import type { EmotionId, WorldParams } from "@/src/features/emotion/domain/types";

export const emotionPresets: Record<EmotionId, WorldParams> = {
  joy: {
    orb: { scale: 1.18, displacement: 0.45, pulseHz: 1.6, hueShift: 0.04 },
    particles: { count: 6500, speed: 1.35, turbulence: 0.35, directionBias: [0, 1, 0] },
    postFx: { bloom: 1.4, aberration: 0.0012, vignette: 0.18, grain: 0.05 },
    camera: { wobble: 0.2, distance: 4.3, fov: 48 },
    palette: { bgA: "#120906", bgB: "#f4a629", accent: "#ffd166" },
  },
  sadness: {
    orb: { scale: 0.88, displacement: 0.12, pulseHz: 0.42, hueShift: -0.25 },
    particles: { count: 2600, speed: 0.48, turbulence: 0.08, directionBias: [0, -1, 0] },
    postFx: { bloom: 0.65, aberration: 0.0004, vignette: 0.36, grain: 0.14 },
    camera: { wobble: 0.04, distance: 4.9, fov: 45 },
    palette: { bgA: "#04080f", bgB: "#224a7a", accent: "#90b4d7" },
  },
  anger: {
    orb: { scale: 1.06, displacement: 0.66, pulseHz: 2.2, hueShift: -0.04 },
    particles: { count: 5200, speed: 1.75, turbulence: 0.72, directionBias: [0.2, 0.3, -0.2] },
    postFx: { bloom: 1.05, aberration: 0.0027, vignette: 0.42, grain: 0.1 },
    camera: { wobble: 0.33, distance: 4.1, fov: 52 },
    palette: { bgA: "#120303", bgB: "#6d0e0e", accent: "#ff4d4d" },
  },
  fear: {
    orb: { scale: 0.82, displacement: 0.3, pulseHz: 1.2, hueShift: -0.36 },
    particles: { count: 3200, speed: 1.1, turbulence: 0.58, directionBias: [0, 0.25, -0.45] },
    postFx: { bloom: 0.72, aberration: 0.0019, vignette: 0.56, grain: 0.2 },
    camera: { wobble: 0.16, distance: 5.2, fov: 46 },
    palette: { bgA: "#08070f", bgB: "#2a2742", accent: "#afb2d7" },
  },
  surprise: {
    orb: { scale: 1.25, displacement: 0.54, pulseHz: 2.6, hueShift: 0.52 },
    particles: { count: 5600, speed: 1.62, turbulence: 0.62, directionBias: [0, 0.8, 0] },
    postFx: { bloom: 1.7, aberration: 0.0018, vignette: 0.15, grain: 0.04 },
    camera: { wobble: 0.26, distance: 4, fov: 55 },
    palette: { bgA: "#041318", bgB: "#16d6d3", accent: "#8ffcff" },
  },
  neutral: {
    orb: { scale: 1, displacement: 0.08, pulseHz: 0.35, hueShift: 0 },
    particles: { count: 2200, speed: 0.32, turbulence: 0.04, directionBias: [0, 0.1, 0] },
    postFx: { bloom: 0.48, aberration: 0.0001, vignette: 0.22, grain: 0.02 },
    camera: { wobble: 0.02, distance: 4.7, fov: 44 },
    palette: { bgA: "#090a0f", bgB: "#323949", accent: "#c7ccd8" },
  },
};

export const emotionEmoji: Record<EmotionId, string> = {
  joy: "😊",
  sadness: "😢",
  anger: "😡",
  fear: "😨",
  surprise: "😮",
  neutral: "😐",
};
