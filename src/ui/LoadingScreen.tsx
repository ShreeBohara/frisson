import { motion, AnimatePresence } from 'motion/react'
import { useUIStore } from '@/stores/useUIStore'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { useEffect, useState } from 'react'

/**
 * Loading screen shown while the 3D scene and AI model initialize.
 * Fades out once everything is ready.
 */
export function LoadingScreen() {
  const isLoading = useUIStore((s) => s.isLoading)
  const setIsLoading = useUIStore((s) => s.setIsLoading)
  const isModelLoaded = useEmotionStore((s) => s.isModelLoaded)
  const modelLoadProgress = useEmotionStore((s) => s.modelLoadProgress)
  const [showHint, setShowHint] = useState(false)

  // Auto-dismiss loading screen after scene + model are ready
  useEffect(() => {
    if (isModelLoaded) {
      const timer = setTimeout(() => {
        setIsLoading(false)
      }, 1500) // Extra 1.5s for the orb to settle
      return () => clearTimeout(timer)
    }
  }, [isModelLoaded, setIsLoading])

  // Show hint text after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowHint(true), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{ background: '#0c0a1a' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        >
          {/* Pulsing circle */}
          <motion.div
            className="w-16 h-16 rounded-full border border-white/20"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Progress text */}
          <motion.p
            className="mt-8 text-sm text-white/40 font-light tracking-widest uppercase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {modelLoadProgress < 100
              ? `Initializing... ${Math.round(modelLoadProgress)}%`
              : 'Ready'}
          </motion.p>

          {/* Progress bar */}
          <div className="mt-4 w-48 h-px bg-white/10 overflow-hidden">
            <motion.div
              className="h-full bg-white/30"
              initial={{ width: '0%' }}
              animate={{ width: `${modelLoadProgress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Hint text */}
          <AnimatePresence>
            {showHint && (
              <motion.p
                className="mt-12 text-xs text-white/20 font-light"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Type words. Feel worlds.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
