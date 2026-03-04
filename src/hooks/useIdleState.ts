import { useEffect, useRef } from 'react'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { useUIStore } from '@/stores/useUIStore'
import { IDLE } from '@/config/constants'
import { EMOTION_TYPES } from '@/config/emotions'
import type { EmotionScores } from '@/types/emotion'

/**
 * Monitors user activity. After IDLE.timeout seconds of no typing:
 * - Cycles placeholder prompts every 5s
 * - Auto-rotates through emotions every 10s to keep the scene alive
 * Resets on any text input change.
 */
export function useIdleState() {
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const promptIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const emotionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const promptIndexRef = useRef(0)
  const emotionIndexRef = useRef(0)

  useEffect(() => {
    const clearAllTimers = () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current)
        idleTimerRef.current = null
      }
      if (promptIntervalRef.current) {
        clearInterval(promptIntervalRef.current)
        promptIntervalRef.current = null
      }
      if (emotionIntervalRef.current) {
        clearInterval(emotionIntervalRef.current)
        emotionIntervalRef.current = null
      }
    }

    const enterIdle = () => {
      useUIStore.getState().setIsIdle(true)

      // Start cycling prompts
      promptIntervalRef.current = setInterval(() => {
        promptIndexRef.current = (promptIndexRef.current + 1) % IDLE.prompts.length
        useUIStore.getState().setIdlePlaceholder(IDLE.prompts[promptIndexRef.current])
      }, IDLE.promptCycleInterval * 1000)

      // Start cycling emotions
      emotionIntervalRef.current = setInterval(() => {
        emotionIndexRef.current = (emotionIndexRef.current + 1) % EMOTION_TYPES.length
        const emotion = EMOTION_TYPES[emotionIndexRef.current]

        // Synthetic scores: 1.0 for the target emotion, 0 for everything else
        const scores: EmotionScores = {
          joy: 0, sadness: 0, anger: 0, fear: 0, surprise: 0, neutral: 0,
        }
        scores[emotion] = 1.0
        useEmotionStore.getState().setEmotionScores(scores)
      }, 10_000)
    }

    const resetIdleTimer = () => {
      clearAllTimers()
      useUIStore.getState().setIsIdle(false)

      // Only start idle timer if model is loaded and text is empty
      const { isModelLoaded, inputText } = useEmotionStore.getState()
      if (isModelLoaded && !inputText.trim()) {
        idleTimerRef.current = setTimeout(enterIdle, IDLE.timeout * 1000)
      }
    }

    // Subscribe to input text changes
    const unsubscribe = useEmotionStore.subscribe((state) => {
      // Reset idle on any input change
      if (state.inputText.trim()) {
        clearAllTimers()
        useUIStore.getState().setIsIdle(false)
      } else {
        // Empty input — start idle countdown
        resetIdleTimer()
      }
    })

    // Initial idle timer start (model may or may not be loaded)
    resetIdleTimer()

    return () => {
      unsubscribe()
      clearAllTimers()
    }
  }, [])
}
