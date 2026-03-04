import type { EmotionType } from './emotion'

export interface SoundscapeConfig {
  emotion: EmotionType
  layers: SoundscapeLayerConfig[]
  masterVolume: number
}

export interface SoundscapeLayerConfig {
  name: string
  type: 'synth' | 'noise' | 'pattern'
  volume: number
  params: Record<string, unknown>
}

export interface AudioState {
  enabled: boolean
  masterVolume: number
  currentSoundscape: EmotionType
  isTransitioning: boolean
}
