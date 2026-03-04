import { motion, AnimatePresence } from 'motion/react'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { useUIStore } from '@/stores/useUIStore'
import { EMOTION_EMOJIS, EMOTION_VISUAL_PARAMS } from '@/config/emotions'

function formatRelativeTime(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function EmotionHistory() {
  const historyOpen = useUIStore((s) => s.historyOpen)
  const toggleHistory = useUIStore((s) => s.toggleHistory)
  const history = useEmotionStore((s) => s.history)
  const displayedHistory = history.slice(-20).reverse()

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={toggleHistory}
        className="pointer-events-auto absolute bottom-6 right-20 w-10 h-10 rounded-full glass flex items-center justify-center text-white/40 hover:text-white/70 transition-colors"
        title="Emotion history"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </button>

      {/* History panel */}
      <AnimatePresence>
        {historyOpen && (
          <motion.div
            className="pointer-events-auto absolute bottom-0 left-0 right-0"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="glass border-t border-white/10 px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/40 text-xs uppercase tracking-wider">
                  Emotion History
                </span>
                <button
                  onClick={toggleHistory}
                  className="text-white/30 hover:text-white/60 transition-colors text-sm"
                >
                  Close
                </button>
              </div>

              {displayedHistory.length === 0 ? (
                <p className="text-white/20 text-sm">
                  No emotions analyzed yet. Start typing to see your history.
                </p>
              ) : (
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {displayedHistory.map((entry) => {
                    const color = EMOTION_VISUAL_PARAMS[entry.emotion].colors.primary
                    return (
                      <motion.div
                        key={entry.id}
                        className="flex-shrink-0 rounded-xl px-4 py-3 min-w-[140px] max-w-[200px]"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          borderLeft: `3px solid ${color}`,
                        }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{EMOTION_EMOJIS[entry.emotion]}</span>
                          <span className="text-white/50 text-xs">
                            {formatRelativeTime(entry.timestamp)}
                          </span>
                        </div>
                        <p className="text-white/60 text-xs leading-snug line-clamp-2">
                          {entry.text || 'No text'}
                        </p>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
