import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
  Noise,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { POST_PROCESSING } from '@/config/constants'

/**
 * Post-processing pipeline.
 * All effect parameters are updated via refs in useFrame —
 * no React re-renders during transitions.
 */
export function PostProcessing() {
  const bloomRef = useRef<any>(null)
  const chromaticRef = useRef<any>(null)
  const vignetteRef = useRef<any>(null)

  useFrame(() => {
    // Read pre-interpolated values from GSAP orchestrator
    const { currentVisualParams } = useEmotionStore.getState()
    const pp = currentVisualParams.postProcessing

    if (bloomRef.current) {
      bloomRef.current.intensity = pp.bloomIntensity
      bloomRef.current.luminanceThreshold = pp.bloomThreshold
    }

    if (chromaticRef.current) {
      const offset = pp.chromaticAberration * 0.001
      chromaticRef.current.offset.set(offset, offset)
    }

    if (vignetteRef.current) {
      vignetteRef.current.darkness = pp.vignetteDarkness
    }
  })

  return (
    <EffectComposer>
      <Bloom
        ref={bloomRef}
        intensity={1.2}
        luminanceThreshold={0.6}
        luminanceSmoothing={0.4}
        mipmapBlur
      />
      <ChromaticAberration
        ref={chromaticRef}
        offset={new THREE.Vector2(0.0, 0.0)}
        blendFunction={BlendFunction.NORMAL}
      />
      <Vignette
        ref={vignetteRef}
        offset={0.3}
        darkness={0.25}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise
        opacity={POST_PROCESSING.noiseOpacity}
        blendFunction={BlendFunction.OVERLAY}
      />
    </EffectComposer>
  )
}
