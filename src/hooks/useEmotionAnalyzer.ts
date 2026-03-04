import { useEffect, useRef, useCallback } from 'react'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { ANALYSIS_DEBOUNCE_MS } from '@/config/emotions'
import type { EmotionType, EmotionScores } from '@/types/emotion'

// Pipeline singleton — loaded once, reused
let pipeline: any = null
let pipelineLoading = false

// Map model labels to our emotion types
const LABEL_MAP: Record<string, EmotionType> = {
  joy: 'joy',
  sadness: 'sadness',
  anger: 'anger',
  disgust: 'anger', // fold disgust into anger
  fear: 'fear',
  surprise: 'surprise',
  neutral: 'neutral',
}

async function loadPipeline(onProgress: (progress: number) => void) {
  if (pipeline) return pipeline
  if (pipelineLoading) {
    // Wait for existing load
    while (pipelineLoading) {
      await new Promise((r) => setTimeout(r, 100))
    }
    return pipeline
  }

  pipelineLoading = true

  try {
    const { pipeline: createPipeline } = await import('@huggingface/transformers')

    onProgress(10)

    pipeline = await createPipeline(
      'text-classification',
      'Xenova/emotion-english-distilroberta-base',
      {
        dtype: 'q8',
        progress_callback: (p: any) => {
          if (p.status === 'progress' && p.progress) {
            onProgress(10 + p.progress * 0.85)
          }
        },
      },
    )

    onProgress(100)
    return pipeline
  } finally {
    pipelineLoading = false
  }
}

function parseModelOutput(output: any): EmotionScores {
  const scores: EmotionScores = {
    joy: 0,
    sadness: 0,
    anger: 0,
    fear: 0,
    surprise: 0,
    neutral: 0,
  }

  if (!output || !Array.isArray(output)) {
    scores.neutral = 1
    return scores
  }

  // Handle both nested [[...]] and flat [...] output shapes
  const items = Array.isArray(output[0]) ? output[0] : output

  for (const item of items) {
    const label = (item.label || '').toLowerCase()
    const score = item.score || 0
    const mapped = LABEL_MAP[label]

    if (mapped) {
      scores[mapped] += score // += handles disgust folding into anger
    }
  }

  // Normalize scores to sum to 1
  const total = Object.values(scores).reduce((a, b) => a + b, 0)
  if (total > 0) {
    for (const key of Object.keys(scores) as EmotionType[]) {
      scores[key] /= total
    }
  } else {
    scores.neutral = 1
  }

  return scores
}

/**
 * Hook that handles the emotion analysis pipeline:
 * - Loads the Transformers.js model on mount
 * - Debounces text input
 * - Classifies emotion and updates the store
 */
export function useEmotionAnalyzer() {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastTextRef = useRef('')

  const inputText = useEmotionStore((s) => s.inputText)
  const setEmotionScores = useEmotionStore((s) => s.setEmotionScores)
  const setModelLoaded = useEmotionStore((s) => s.setModelLoaded)
  const setModelLoadProgress = useEmotionStore((s) => s.setModelLoadProgress)
  const addHistoryEntry = useEmotionStore((s) => s.addHistoryEntry)

  // Load model on mount
  useEffect(() => {
    loadPipeline((progress) => {
      setModelLoadProgress(progress)
    }).then(() => {
      setModelLoaded(true)
    }).catch((err) => {
      console.error('Failed to load emotion model:', err)
      // Fallback: mark as loaded with neutral default
      setModelLoaded(true)
    })
  }, [setModelLoaded, setModelLoadProgress])

  // Analyze text when it changes (debounced)
  const analyzeText = useCallback(
    async (text: string) => {
      if (!text.trim() || !pipeline) return

      try {
        const result = await pipeline(text, { topk: null })
        const scores = parseModelOutput(result)
        setEmotionScores(scores)

        // Determine dominant for history
        let dominant: EmotionType = 'neutral'
        let maxScore = 0
        for (const [emotion, score] of Object.entries(scores)) {
          if (score > maxScore) {
            maxScore = score
            dominant = emotion as EmotionType
          }
        }

        addHistoryEntry({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          emotion: dominant,
          text: text.slice(0, 100),
          scores,
          timestamp: Date.now(),
        })
      } catch (err) {
        console.error('Emotion analysis failed:', err)
      }
    },
    [setEmotionScores, addHistoryEntry],
  )

  useEffect(() => {
    if (inputText === lastTextRef.current) return
    lastTextRef.current = inputText

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (!inputText.trim()) return

    debounceRef.current = setTimeout(() => {
      analyzeText(inputText)
    }, ANALYSIS_DEBOUNCE_MS)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [inputText, analyzeText])
}
