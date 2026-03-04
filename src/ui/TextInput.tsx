import { useCallback, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { useUIStore } from '@/stores/useUIStore'
import { EMOTION_VISUAL_PARAMS } from '@/config/emotions'

/**
 * The glass text input — the primary interaction point.
 * Pill-shaped, floating, with a subtle glow matching the current emotion.
 */
export function TextInput() {
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const dominantEmotion = useEmotionStore((s) => s.dominantEmotion)
  const setInputText = useEmotionStore((s) => s.setInputText)
  const isModelLoaded = useEmotionStore((s) => s.isModelLoaded)
  const isIdle = useUIStore((s) => s.isIdle)
  const idlePlaceholder = useUIStore((s) => s.idlePlaceholder)

  const emotionColor = EMOTION_VISUAL_PARAMS[dominantEmotion].colors.primary

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputText(e.target.value)
    },
    [setInputText],
  )

  return (
    <motion.div
      className="pointer-events-auto w-full max-w-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.5 }}
    >
      <div
        className="glass rounded-2xl px-5 py-4 transition-shadow duration-700"
        style={{
          boxShadow: focused
            ? `0 0 30px ${emotionColor}20, 0 0 60px ${emotionColor}10`
            : `0 0 15px ${emotionColor}10`,
        }}
      >
        <textarea
          ref={inputRef}
          className="w-full bg-transparent text-white/90 text-base placeholder-white/30 outline-none resize-none leading-relaxed"
          placeholder={!isModelLoaded ? 'Loading emotion model...' : isIdle ? idlePlaceholder : 'What are you feeling?'}
          rows={focused ? 3 : 1}
          disabled={!isModelLoaded}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            transition: 'height 0.3s ease',
          }}
        />
        {!isModelLoaded && (
          <div className="mt-2">
            <div className="h-0.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-white/30 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${useEmotionStore.getState().modelLoadProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
