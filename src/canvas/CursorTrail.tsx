import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEmotionStore } from '@/stores/useEmotionStore'

const TRAIL_COUNT = 30

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;

  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (200.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;
    gl_FragColor = vec4(uColor, alpha);
  }
`

/**
 * WebGL cursor trail — small particles that follow the mouse
 * in 3D space with a comet-tail effect.
 */
export function CursorTrail() {
  const pointsRef = useRef<THREE.Points>(null)
  const trailPositions = useRef<THREE.Vector3[]>(
    Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector3()),
  )
  const worldPos = useRef(new THREE.Vector3())

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(TRAIL_COUNT * 3)
    const sizes = new Float32Array(TRAIL_COUNT)
    const alphas = new Float32Array(TRAIL_COUNT)

    for (let i = 0; i < TRAIL_COUNT; i++) {
      sizes[i] = (1 - i / TRAIL_COUNT) * 3.0
      alphas[i] = (1 - i / TRAIL_COUNT) * 0.6
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))

    const unis = {
      uColor: { value: new THREE.Color('#9ca3af') },
    }

    return { geometry: geo, uniforms: unis }
  }, [])

  useFrame((state) => {
    // Convert mouse to world position on a plane at z=0
    const { x, y } = state.pointer
    worldPos.current.set(x * 2.5, y * 2.5, 2)

    // Shift trail: move each point to the position of the one before it
    for (let i = TRAIL_COUNT - 1; i > 0; i--) {
      trailPositions.current[i].lerp(trailPositions.current[i - 1], 0.4)
    }
    trailPositions.current[0].lerp(worldPos.current, 0.3)

    // Update geometry positions
    const posAttr = geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < TRAIL_COUNT; i++) {
      posAttr.setXYZ(
        i,
        trailPositions.current[i].x,
        trailPositions.current[i].y,
        trailPositions.current[i].z,
      )
    }
    posAttr.needsUpdate = true

    // Update color from emotion (keep small per-frame lerp for smooth trail)
    const { currentVisualParams } = useEmotionStore.getState()
    const targetColor = new THREE.Color(currentVisualParams.colors.accent)
    uniforms.uColor.value.lerp(targetColor, 0.05)
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
