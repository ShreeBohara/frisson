import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { TRANSITION_DURATION } from '@/config/emotions'
import { lerp } from '@/utils/lerp'
import { lerpColorOklabHex } from '@/utils/color'
import type { VisualParams } from '@/types/emotion'

/**
 * Interpolate all visual params between previous and target using OKLAB for colors.
 */
function interpolateVisualParams(
  prev: VisualParams,
  target: VisualParams,
  t: number,
): VisualParams {
  return {
    displacement: {
      amplitude: lerp(prev.displacement.amplitude, target.displacement.amplitude, t),
      frequency: lerp(prev.displacement.frequency, target.displacement.frequency, t),
      octaves: lerp(prev.displacement.octaves, target.displacement.octaves, t),
      speed: lerp(prev.displacement.speed, target.displacement.speed, t),
    },
    colors: {
      primary: lerpColorOklabHex(prev.colors.primary, target.colors.primary, t),
      secondary: lerpColorOklabHex(prev.colors.secondary, target.colors.secondary, t),
      accent: lerpColorOklabHex(prev.colors.accent, target.colors.accent, t),
      background: lerpColorOklabHex(prev.colors.background, target.colors.background, t),
    },
    particles: {
      velocity: lerp(prev.particles.velocity, target.particles.velocity, t),
      spread: lerp(prev.particles.spread, target.particles.spread, t),
      direction: [
        lerp(prev.particles.direction[0], target.particles.direction[0], t),
        lerp(prev.particles.direction[1], target.particles.direction[1], t),
        lerp(prev.particles.direction[2], target.particles.direction[2], t),
      ],
      colorStart: lerpColorOklabHex(prev.particles.colorStart, target.particles.colorStart, t),
      colorEnd: lerpColorOklabHex(prev.particles.colorEnd, target.particles.colorEnd, t),
    },
    postProcessing: {
      bloomIntensity: lerp(prev.postProcessing.bloomIntensity, target.postProcessing.bloomIntensity, t),
      bloomThreshold: lerp(prev.postProcessing.bloomThreshold, target.postProcessing.bloomThreshold, t),
      chromaticAberration: lerp(prev.postProcessing.chromaticAberration, target.postProcessing.chromaticAberration, t),
      vignetteDarkness: lerp(prev.postProcessing.vignetteDarkness, target.postProcessing.vignetteDarkness, t),
      colorSaturation: lerp(prev.postProcessing.colorSaturation, target.postProcessing.colorSaturation, t),
    },
    environment: {
      fogColor: lerpColorOklabHex(prev.environment.fogColor, target.environment.fogColor, t),
      fogDensity: lerp(prev.environment.fogDensity, target.environment.fogDensity, t),
      ambientIntensity: lerp(prev.environment.ambientIntensity, target.environment.ambientIntensity, t),
    },
  }
}

/**
 * GSAP-driven transition orchestrator.
 * When an emotion changes, animates transitionProgress from 0→1 over TRANSITION_DURATION
 * and writes interpolated visual params to the store each frame.
 * All canvas components read `currentVisualParams` instead of doing their own lerps.
 */
export function useEmotionTransition() {
  const tweenRef = useRef<gsap.core.Tween | null>(null)
  const progressRef = useRef({ value: 1 })

  useEffect(() => {
    let prevTransitioning = useEmotionStore.getState().isTransitioning

    const unsubscribe = useEmotionStore.subscribe((state) => {
      const nowTransitioning = state.isTransitioning

      // Only trigger on rising edge: false → true
      if (nowTransitioning && !prevTransitioning) {
        // Kill any existing tween
        if (tweenRef.current) {
          tweenRef.current.kill()
        }

        // Reset progress
        progressRef.current.value = 0

        tweenRef.current = gsap.to(progressRef.current, {
          value: 1,
          duration: TRANSITION_DURATION,
          ease: 'power2.inOut',
          onUpdate: () => {
            const t = progressRef.current.value
            const { previousVisualParams, targetVisualParams } = useEmotionStore.getState()
            const interpolated = interpolateVisualParams(previousVisualParams, targetVisualParams, t)
            useEmotionStore.setState({
              currentVisualParams: interpolated,
              transitionProgress: t,
            })
          },
          onComplete: () => {
            useEmotionStore.setState({
              isTransitioning: false,
              transitionProgress: 1,
              currentVisualParams: useEmotionStore.getState().targetVisualParams,
            })
          },
        })
      }

      prevTransitioning = nowTransitioning
    })

    return () => {
      unsubscribe()
      if (tweenRef.current) {
        tweenRef.current.kill()
      }
    }
  }, [])
}
