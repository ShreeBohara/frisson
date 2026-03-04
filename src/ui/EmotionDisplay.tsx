import { motion, AnimatePresence } from 'motion/react'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { EMOTION_LABELS, EMOTION_EMOJIS, EMOTION_VISUAL_PARAMS } from '@/config/emotions'

/**
 * Subtle emotion label display in the top-right corner.
 * Shows the current detected emotion with emoji, label, and confidence.
 */
export function EmotionDisplay() {
  const dominantEmotion = useEmotionStore((s) => s.dominantEmotion)
  const rawScores = useEmotionStore((s) => s.rawScores)
  const isModelLoaded = useEmotionStore((s) => s.isModelLoaded)

  if (!isModelLoaded) return null

  const confidence = Math.round(rawScores[dominantEmotion] * 100)
  const emotionColor = EMOTION_VISUAL_PARAMS[dominantEmotion].colors.primary

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={dominantEmotion}
        className="pointer-events-auto glass rounded-xl px-4 py-2.5 flex items-center gap-3"
        initial={{ opacity: 0, scale: 0.9, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: -10 }}
        transition={{ duration: 0.5 }}
        style={{
          boxShadow: `0 0 20px ${emotionColor}15`,
        }}
      >
        <span className="text-lg">{EMOTION_EMOJIS[dominantEmotion]}</span>
        <span className="text-sm text-white/80 font-medium">
          {EMOTION_LABELS[dominantEmotion]}
        </span>
        <div className="flex items-center gap-1.5">
          <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: emotionColor }}
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <span className="text-xs text-white/40 tabular-nums">
            {confidence}%
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
