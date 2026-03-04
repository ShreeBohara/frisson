import { create } from 'zustand'
import type { EmotionType } from '@/types/emotion'
import { DEFAULT_EMOTION } from '@/config/emotions'

interface AudioStoreState {
  enabled: boolean
  masterVolume: number
  currentSoundscape: EmotionType
  isInitialized: boolean

  setEnabled: (enabled: boolean) => void
  setMasterVolume: (volume: number) => void
  setCurrentSoundscape: (emotion: EmotionType) => void
  setInitialized: (initialized: boolean) => void
}

export const useAudioStore = create<AudioStoreState>((set) => ({
  enabled: false,
  masterVolume: 0.7,
  currentSoundscape: DEFAULT_EMOTION,
  isInitialized: false,

  setEnabled: (enabled) => set({ enabled }),
  setMasterVolume: (volume) => set({ masterVolume: Math.max(0, Math.min(1, volume)) }),
  setCurrentSoundscape: (emotion) => set({ currentSoundscape: emotion }),
  setInitialized: (initialized) => set({ isInitialized: initialized }),
}))
