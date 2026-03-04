import type { EmotionType, VisualParams } from '@/types/emotion'

/**
 * SINGLE SOURCE OF TRUTH for all per-emotion visual parameters.
 * Every system (orb, particles, post-processing, audio, environment)
 * reads from this config. To tune "what does Anger look like," you
 * change ONE file — this one.
 */

export const EMOTION_LABELS: Record<EmotionType, string> = {
  joy: 'Joy',
  sadness: 'Sadness',
  anger: 'Anger',
  fear: 'Fear',
  surprise: 'Surprise',
  neutral: 'Neutral',
}

export const EMOTION_EMOJIS: Record<EmotionType, string> = {
  joy: '\u{1F60A}',
  sadness: '\u{1F622}',
  anger: '\u{1F621}',
  fear: '\u{1F628}',
  surprise: '\u{1F62E}',
  neutral: '\u{1F610}',
}

export const EMOTION_VISUAL_PARAMS: Record<EmotionType, VisualParams> = {
  joy: {
    displacement: {
      amplitude: 0.4,
      frequency: 1.2,
      octaves: 3,
      speed: 0.5,
    },
    colors: {
      primary: '#f59e0b',   // warm gold
      secondary: '#f97316', // amber
      accent: '#fbbf24',    // bright yellow
      background: '#1a0e00', // dark warm
    },
    particles: {
      velocity: 1.2,
      spread: 2.5,
      direction: [0, 1, 0], // upward burst
      colorStart: '#fbbf24',
      colorEnd: '#f97316',
    },
    postProcessing: {
      bloomIntensity: 1.8,
      bloomThreshold: 0.6,
      chromaticAberration: 0.0,
      vignetteDarkness: 0.3,
      colorSaturation: 1.3,
    },
    environment: {
      fogColor: '#1a0e00',
      fogDensity: 0.02,
      ambientIntensity: 0.8,
    },
  },

  sadness: {
    displacement: {
      amplitude: 0.15,
      frequency: 0.6,
      octaves: 6,
      speed: 0.1,
    },
    colors: {
      primary: '#3b82f6',   // deep blue
      secondary: '#64748b', // slate
      accent: '#818cf8',    // muted indigo
      background: '#020617', // near black blue
    },
    particles: {
      velocity: 0.3,
      spread: 1.0,
      direction: [0, -1, 0], // downward drift
      colorStart: '#60a5fa',
      colorEnd: '#1e3a5f',
    },
    postProcessing: {
      bloomIntensity: 1.0,
      bloomThreshold: 0.7,
      chromaticAberration: 0.15,
      vignetteDarkness: 0.7,
      colorSaturation: 0.6,
    },
    environment: {
      fogColor: '#020617',
      fogDensity: 0.03,
      ambientIntensity: 0.4,
    },
  },

  anger: {
    displacement: {
      amplitude: 0.7,
      frequency: 3.0,
      octaves: 2,
      speed: 1.5,
    },
    colors: {
      primary: '#dc2626',   // crimson
      secondary: '#1a1a1a', // near black
      accent: '#f87171',    // hot red
      background: '#0a0000', // dark red-black
    },
    particles: {
      velocity: 2.0,
      spread: 3.0,
      direction: [0.5, 0.5, 0.5], // chaotic
      colorStart: '#ef4444',
      colorEnd: '#7f1d1d',
    },
    postProcessing: {
      bloomIntensity: 1.5,
      bloomThreshold: 0.5,
      chromaticAberration: 0.8,
      vignetteDarkness: 0.6,
      colorSaturation: 1.5,
    },
    environment: {
      fogColor: '#0a0000',
      fogDensity: 0.03,
      ambientIntensity: 0.5,
    },
  },

  fear: {
    displacement: {
      amplitude: 0.5,
      frequency: 2.0,
      octaves: 4,
      speed: 0.8,
    },
    colors: {
      primary: '#7c3aed',   // dark purple
      secondary: '#1f2937', // cold grey
      accent: '#a78bfa',    // pale purple
      background: '#030012', // near black purple
    },
    particles: {
      velocity: 0.8,
      spread: 0.5,
      direction: [0, 0, -1], // scatter away
      colorStart: '#8b5cf6',
      colorEnd: '#1e1b4b',
    },
    postProcessing: {
      bloomIntensity: 1.2,
      bloomThreshold: 0.6,
      chromaticAberration: 0.5,
      vignetteDarkness: 0.8,
      colorSaturation: 0.7,
    },
    environment: {
      fogColor: '#030012',
      fogDensity: 0.04,
      ambientIntensity: 0.35,
    },
  },

  surprise: {
    displacement: {
      amplitude: 0.6,
      frequency: 1.8,
      octaves: 3,
      speed: 2.0,
    },
    colors: {
      primary: '#06b6d4',   // electric cyan
      secondary: '#ffffff', // white flash
      accent: '#22d3ee',    // bright teal
      background: '#001a1f', // dark cyan
    },
    particles: {
      velocity: 2.5,
      spread: 4.0,
      direction: [1, 1, 1], // radial burst
      colorStart: '#22d3ee',
      colorEnd: '#ffffff',
    },
    postProcessing: {
      bloomIntensity: 2.5,
      bloomThreshold: 0.4,
      chromaticAberration: 0.3,
      vignetteDarkness: 0.2,
      colorSaturation: 1.6,
    },
    environment: {
      fogColor: '#001a1f',
      fogDensity: 0.01,
      ambientIntensity: 1.0,
    },
  },

  neutral: {
    displacement: {
      amplitude: 0.25,
      frequency: 1.0,
      octaves: 5,
      speed: 0.3,
    },
    colors: {
      primary: '#6366f1',   // soft indigo
      secondary: '#1e1b4b', // deep indigo-black
      accent: '#a5b4fc',    // light periwinkle
      background: '#0c0a1a', // dark indigo-black
    },
    particles: {
      velocity: 0.4,
      spread: 1.5,
      direction: [0, 0.2, 0], // gentle float
      colorStart: '#a5b4fc',
      colorEnd: '#312e81',
    },
    postProcessing: {
      bloomIntensity: 1.2,
      bloomThreshold: 0.6,
      chromaticAberration: 0.1,
      vignetteDarkness: 0.25,
      colorSaturation: 1.0,
    },
    environment: {
      fogColor: '#0c0a1a',
      fogDensity: 0.01,
      ambientIntensity: 0.65,
    },
  },
}

/** Transition duration in seconds */
export const TRANSITION_DURATION = 2.5

/** Debounce delay for emotion analysis in ms */
export const ANALYSIS_DEBOUNCE_MS = 300

/** All valid emotion types */
export const EMOTION_TYPES: EmotionType[] = [
  'joy', 'sadness', 'anger', 'fear', 'surprise', 'neutral',
]

/** Default emotion on load */
export const DEFAULT_EMOTION: EmotionType = 'neutral'
