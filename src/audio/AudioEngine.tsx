import { useEffect, useRef } from 'react'
import * as Tone from 'tone'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { useAudioStore } from '@/stores/useAudioStore'
import type { EmotionType } from '@/types/emotion'
import { createJoySoundscape } from './soundscapes/joy'
import { createSadnessSoundscape } from './soundscapes/sadness'
import { createAngerSoundscape } from './soundscapes/anger'
import { createFearSoundscape } from './soundscapes/fear'
import { createSurpriseSoundscape } from './soundscapes/surprise'
import { createNeutralSoundscape } from './soundscapes/neutral'

interface Soundscape {
  nodes: any[]
  loops: any[]
  volume: Tone.Volume
  start: () => void
  stop: () => void
}

type SoundscapeFactory = () => Soundscape

const FACTORIES: Record<EmotionType, SoundscapeFactory> = {
  joy: createJoySoundscape,
  sadness: createSadnessSoundscape,
  anger: createAngerSoundscape,
  fear: createFearSoundscape,
  surprise: createSurpriseSoundscape,
  neutral: createNeutralSoundscape,
}

/**
 * Audio engine component.
 * Manages Tone.js lifecycle, soundscape creation, and crossfading.
 * Rendered as an invisible component in the React tree.
 */
export function AudioEngine() {
  const currentSoundscapeRef = useRef<Soundscape | null>(null)
  const currentEmotionRef = useRef<EmotionType>('neutral')
  const initializedRef = useRef(false)

  const enabled = useAudioStore((s) => s.enabled)
  const setInitialized = useAudioStore((s) => s.setInitialized)
  const setCurrentSoundscape = useAudioStore((s) => s.setCurrentSoundscape)

  // Initialize audio on first user interaction
  useEffect(() => {
    if (!enabled || initializedRef.current) return

    const initAudio = async () => {
      try {
        await Tone.start()
        Tone.getDestination().volume.value = -6

        // Create initial neutral soundscape
        const soundscape = FACTORIES.neutral()
        soundscape.nodes.forEach((node) => {
          if (node.toDestination) node.toDestination()
        })

        Tone.getTransport().start()
        soundscape.start()

        currentSoundscapeRef.current = soundscape
        currentEmotionRef.current = 'neutral'
        initializedRef.current = true
        setInitialized(true)
        setCurrentSoundscape('neutral')
      } catch (err) {
        console.error('Audio init failed:', err)
      }
    }

    initAudio()

    return () => {
      if (currentSoundscapeRef.current) {
        currentSoundscapeRef.current.stop()
        currentSoundscapeRef.current.nodes.forEach((node) => {
          if (node.dispose) node.dispose()
        })
      }
      Tone.getTransport().stop()
    }
  }, [enabled, setInitialized, setCurrentSoundscape])

  // React to emotion changes
  useEffect(() => {
    if (!initializedRef.current || !enabled) return

    const unsubscribe = useEmotionStore.subscribe((state) => {
      const newEmotion = state.dominantEmotion

      if (newEmotion === currentEmotionRef.current) return
      if (!state.isTransitioning) return

      // Crossfade to new soundscape
      const oldSoundscape = currentSoundscapeRef.current

      // Create new soundscape
      const newSoundscape = FACTORIES[newEmotion]()
      newSoundscape.nodes.forEach((node) => {
        if (node.toDestination) node.toDestination()
      })

      // Start new soundscape quietly
      newSoundscape.volume.volume.value = -60
      newSoundscape.start()

      // Crossfade: fade out old, fade in new
      const fadeTime = 2.0

      newSoundscape.volume.volume.rampTo(-6, fadeTime)

      if (oldSoundscape) {
        oldSoundscape.volume.volume.rampTo(-60, fadeTime * 0.8)

        // Dispose old after fade
        setTimeout(() => {
          oldSoundscape.stop()
          oldSoundscape.nodes.forEach((node) => {
            if (node.dispose) node.dispose()
          })
        }, fadeTime * 1000 + 500)
      }

      currentSoundscapeRef.current = newSoundscape
      currentEmotionRef.current = newEmotion
      setCurrentSoundscape(newEmotion)
    })

    return unsubscribe
  }, [enabled, setCurrentSoundscape])

  return null
}
