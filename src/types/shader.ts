export interface DisplacementParams {
  amplitude: number
  frequency: number
  octaves: number
  speed: number
  time: number
}

export interface ParticleParams {
  count: number
  velocity: number
  spread: number
  lifetime: number
  direction: [number, number, number]
  colorStart: [number, number, number]
  colorEnd: [number, number, number]
  cursorPosition: [number, number, number]
  cursorRepulsion: number
}

export interface PostProcessingParams {
  bloomIntensity: number
  bloomThreshold: number
  chromaticAberration: number
  vignetteDarkness: number
  colorSaturation: number
  noiseOpacity: number
}
