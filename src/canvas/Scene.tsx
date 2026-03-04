import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import * as THREE from 'three'
import { Orb } from './Orb'
import { ParticleField } from './ParticleField'
import { CursorTrail } from './CursorTrail'
import { Environment } from './Environment'
import { PostProcessing } from './PostProcessing'
import { CAMERA } from '@/config/constants'
import { useEmotionStore } from '@/stores/useEmotionStore'

function CameraBreathing() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const breath = Math.sin(t * Math.PI * 2 * CAMERA.fovBreathingSpeed)
    camera.fov = CAMERA.fov + breath * CAMERA.fovBreathingRange
    camera.updateProjectionMatrix()
  })

  return null
}

/**
 * Dynamically transitions the scene background color to match the current emotion.
 * Without this, the Canvas renders as white (Three.js default clear color).
 */
function SceneBackground() {
  const colorRef = useRef(new THREE.Color('#0c0a1a'))
  const scene = useThree((s) => s.scene)

  // Set initial background immediately
  scene.background = colorRef.current

  useFrame(() => {
    const { currentVisualParams } = useEmotionStore.getState()
    const targetColor = currentVisualParams.colors.background
    colorRef.current.lerp(new THREE.Color(targetColor), 0.03)
    scene.background = colorRef.current
  })

  return null
}

export function Scene() {
  return (
    <Canvas
      camera={{
        position: CAMERA.position,
        fov: CAMERA.fov,
        near: CAMERA.near,
        far: CAMERA.far,
      }}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
      }}
    >
      <SceneBackground />
      <CameraBreathing />
      <Suspense fallback={null}>
        <Orb />
        <ParticleField />
        <CursorTrail />
        <Environment />
      </Suspense>
      <PostProcessing />
    </Canvas>
  )
}
