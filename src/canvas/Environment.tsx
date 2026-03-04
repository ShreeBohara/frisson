import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEmotionStore } from '@/stores/useEmotionStore'

/**
 * Scene environment: lighting, fog, and ambient atmosphere.
 * Transitions color temperature and intensity with emotion changes.
 */
export function Environment() {
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const pointRef = useRef<THREE.PointLight>(null)
  const fogRef = useRef<THREE.Fog>(null)

  useFrame(() => {
    // Read pre-interpolated values from GSAP orchestrator
    const { currentVisualParams } = useEmotionStore.getState()
    const env = currentVisualParams.environment

    if (fogRef.current) {
      fogRef.current.color.set(env.fogColor)
    }

    if (ambientRef.current) {
      ambientRef.current.intensity = env.ambientIntensity
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.65} />
      <pointLight
        ref={pointRef}
        position={[5, 5, 5]}
        intensity={1}
        color="#ffffff"
      />
      <pointLight
        position={[-5, -3, -5]}
        intensity={0.3}
        color="#8b5cf6"
      />
      <fog ref={fogRef} attach="fog" args={['#0c0a1a', 15, 80]} />
    </>
  )
}
