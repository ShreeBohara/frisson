import { useEffect, useRef } from 'react'
import { motion, useSpring, useMotionValue } from 'motion/react'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { EMOTION_VISUAL_PARAMS } from '@/config/emotions'

/**
 * DOM-based custom cursor with spring physics.
 * Changes color based on current emotion.
 */
export function CustomCursor() {
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const springX = useSpring(cursorX, { stiffness: 500, damping: 30 })
  const springY = useSpring(cursorY, { stiffness: 500, damping: 30 })

  const dominantEmotion = useEmotionStore((s) => s.dominantEmotion)
  const emotionColor = EMOTION_VISUAL_PARAMS[dominantEmotion].colors.accent

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
    }

    window.addEventListener('mousemove', handleMove)
    document.body.classList.add('custom-cursor-active')

    return () => {
      window.removeEventListener('mousemove', handleMove)
      document.body.classList.remove('custom-cursor-active')
    }
  }, [cursorX, cursorY])

  // Only show on devices that have a mouse
  if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) {
    return null
  }

  return (
    <>
      {/* Outer ring */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-50 rounded-full border"
        style={{
          x: springX,
          y: springY,
          width: 32,
          height: 32,
          translateX: '-50%',
          translateY: '-50%',
          borderColor: emotionColor,
          opacity: 0.5,
          transition: 'border-color 1s ease',
        }}
      />
      {/* Inner dot */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-50 rounded-full"
        style={{
          x: cursorX,
          y: cursorY,
          width: 6,
          height: 6,
          translateX: '-50%',
          translateY: '-50%',
          backgroundColor: emotionColor,
          transition: 'background-color 1s ease',
        }}
      />
    </>
  )
}
