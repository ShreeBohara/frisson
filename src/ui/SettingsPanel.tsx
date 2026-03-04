import { motion, AnimatePresence } from 'motion/react'
import { useUIStore } from '@/stores/useUIStore'
import { useAudioStore } from '@/stores/useAudioStore'

/**
 * Minimal settings panel — slide-in from the right.
 * Audio toggle and volume control.
 */
export function SettingsPanel() {
  const settingsOpen = useUIStore((s) => s.settingsOpen)
  const toggleSettings = useUIStore((s) => s.toggleSettings)
  const audioEnabled = useAudioStore((s) => s.enabled)
  const setAudioEnabled = useAudioStore((s) => s.setEnabled)
  const masterVolume = useAudioStore((s) => s.masterVolume)
  const setMasterVolume = useAudioStore((s) => s.setMasterVolume)

  return (
    <>
      {/* Settings toggle button */}
      <button
        onClick={toggleSettings}
        className="pointer-events-auto absolute bottom-6 right-6 w-10 h-10 glass rounded-full flex items-center justify-center text-white/50 hover:text-white/80 transition-colors"
        aria-label="Settings"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      </button>

      {/* Settings drawer */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            className="pointer-events-auto absolute right-0 top-0 h-full w-72 glass flex flex-col p-6 gap-6"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <h2 className="text-sm text-white/60 font-medium tracking-wider uppercase">
              Settings
            </h2>

            {/* Audio toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/70">Sound</span>
              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`w-10 h-6 rounded-full transition-colors ${
                  audioEnabled ? 'bg-white/30' : 'bg-white/10'
                }`}
              >
                <motion.div
                  className="w-4 h-4 bg-white rounded-full mx-1"
                  animate={{ x: audioEnabled ? 16 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            {/* Volume slider */}
            {audioEnabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/40">Vol</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={masterVolume}
                    onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                    className="flex-1 h-1 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white/60"
                  />
                </div>
              </motion.div>
            )}

            {/* About */}
            <div className="mt-auto">
              <p className="text-xs text-white/20 leading-relaxed">
                Emotion Mapper
                <br />
                An AI-driven sensory experience.
                <br />
                Type words. Feel worlds.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
