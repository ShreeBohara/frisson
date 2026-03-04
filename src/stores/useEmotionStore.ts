import { create } from 'zustand'
import type { EmotionType, EmotionScores, EmotionHistoryEntry, VisualParams } from '@/types/emotion'
import { DEFAULT_EMOTION, EMOTION_VISUAL_PARAMS } from '@/config/emotions'

interface EmotionState {
  // AI output
  rawScores: EmotionScores
  dominantEmotion: EmotionType
  previousEmotion: EmotionType

  // Input text
  inputText: string

  // Transition
  transitionProgress: number
  isTransitioning: boolean

  // History
  history: EmotionHistoryEntry[]

  // Visual params: previous, target, and current (interpolated by GSAP)
  targetVisualParams: VisualParams
  previousVisualParams: VisualParams
  currentVisualParams: VisualParams

  // Model loading
  isModelLoaded: boolean
  modelLoadProgress: number

  // Actions
  setInputText: (text: string) => void
  setEmotionScores: (scores: EmotionScores) => void
  setTransitionProgress: (progress: number) => void
  setIsTransitioning: (transitioning: boolean) => void
  addHistoryEntry: (entry: EmotionHistoryEntry) => void
  setModelLoaded: (loaded: boolean) => void
  setModelLoadProgress: (progress: number) => void
}

const DEFAULT_SCORES: EmotionScores = {
  joy: 0,
  sadness: 0,
  anger: 0,
  fear: 0,
  surprise: 0,
  neutral: 1,
}

function getDominantEmotion(scores: EmotionScores): EmotionType {
  let maxScore = -1
  let dominant: EmotionType = 'neutral'

  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score
      dominant = emotion as EmotionType
    }
  }

  return dominant
}

export const useEmotionStore = create<EmotionState>((set, get) => ({
  rawScores: DEFAULT_SCORES,
  dominantEmotion: DEFAULT_EMOTION,
  previousEmotion: DEFAULT_EMOTION,
  inputText: '',
  transitionProgress: 1,
  isTransitioning: false,
  history: [],
  targetVisualParams: EMOTION_VISUAL_PARAMS[DEFAULT_EMOTION],
  previousVisualParams: EMOTION_VISUAL_PARAMS[DEFAULT_EMOTION],
  currentVisualParams: EMOTION_VISUAL_PARAMS[DEFAULT_EMOTION],
  isModelLoaded: false,
  modelLoadProgress: 0,

  setInputText: (text) => set({ inputText: text }),

  setEmotionScores: (scores) => {
    const dominant = getDominantEmotion(scores)
    const current = get().dominantEmotion

    if (dominant !== current) {
      // If mid-transition, snapshot current interpolated values as the new "previous"
      const previousVisualParams = get().isTransitioning
        ? get().currentVisualParams
        : EMOTION_VISUAL_PARAMS[current]

      set({
        rawScores: scores,
        previousEmotion: current,
        dominantEmotion: dominant,
        previousVisualParams,
        targetVisualParams: EMOTION_VISUAL_PARAMS[dominant],
        transitionProgress: 0,
        isTransitioning: true,
      })
    } else {
      set({ rawScores: scores })
    }
  },

  setTransitionProgress: (progress) => {
    set({
      transitionProgress: progress,
      isTransitioning: progress < 1,
    })
  },

  setIsTransitioning: (transitioning) => set({ isTransitioning: transitioning }),

  addHistoryEntry: (entry) =>
    set((state) => ({
      history: [...state.history, entry].slice(-50),
    })),

  setModelLoaded: (loaded) => set({ isModelLoaded: loaded }),
  setModelLoadProgress: (progress) => set({ modelLoadProgress: progress }),
}))
