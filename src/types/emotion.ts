export type EmotionType =
  | 'joy'
  | 'sadness'
  | 'anger'
  | 'fear'
  | 'surprise'
  | 'neutral'

export interface EmotionScores {
  joy: number
  sadness: number
  anger: number
  fear: number
  surprise: number
  neutral: number
}

export interface EmotionHistoryEntry {
  id: string
  emotion: EmotionType
  text: string
  scores: EmotionScores
  timestamp: number
}

export interface VisualParams {
  displacement: {
    amplitude: number
    frequency: number
    octaves: number
    speed: number
  }
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
  }
  particles: {
    velocity: number
    spread: number
    direction: [number, number, number]
    colorStart: string
    colorEnd: string
  }
  postProcessing: {
    bloomIntensity: number
    bloomThreshold: number
    chromaticAberration: number
    vignetteDarkness: number
    colorSaturation: number
  }
  environment: {
    fogColor: string
    fogDensity: number
    ambientIntensity: number
  }
}
