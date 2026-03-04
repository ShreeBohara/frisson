import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEmotionStore } from '@/stores/useEmotionStore'

const PARTICLE_COUNT = 15_000 // Good balance of visual density and performance

// Vertex shader: positions particles, applies size based on life, colors by emotion
const vertexShader = /* glsl */ `
  attribute float aLife;
  attribute float aSize;
  attribute float aRandom;

  uniform float uTime;
  uniform float uVelocity;
  uniform float uSpread;
  uniform vec3 uDirection;
  uniform vec3 uColorStart;
  uniform vec3 uColorEnd;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Animate position based on life and direction
    float life = mod(aLife + uTime * uVelocity * 0.1, 1.0);
    float age = life;

    // Position: starts near orb, drifts outward along direction
    vec3 offset = uDirection * age * uSpread;

    // Add organic swirl
    float angle = aRandom * 6.2831 + uTime * 0.5;
    float radius = age * uSpread * 0.5;
    offset.x += cos(angle + aRandom * 10.0) * radius * 0.3;
    offset.y += sin(angle * 0.7 + aRandom * 7.0) * radius * 0.3;
    offset.z += cos(angle * 1.3 + aRandom * 5.0) * radius * 0.2;

    vec3 pos = position + offset;

    // Color: blend start to end based on age
    vColor = mix(uColorStart, uColorEnd, age);

    // Alpha: fade in then out over lifetime
    vAlpha = smoothstep(0.0, 0.1, age) * smoothstep(1.0, 0.6, age);

    // Size: varies by random seed, shrinks with age
    float size = aSize * (1.0 - age * 0.3) * 3.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`

// Fragment shader: soft circular particle with glow
const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Circular soft particle
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);

    // Soft circle with glow
    float alpha = smoothstep(0.5, 0.05, dist) * vAlpha * 1.5;

    // Glow ring
    float ring = smoothstep(0.5, 0.3, dist) - smoothstep(0.3, 0.0, dist);
    vec3 color = vColor + vColor * ring * 0.8;

    gl_FragColor = vec4(color, alpha);
  }
`

export function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null)

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry()

    // Position: randomly distributed around the orb
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const lifes = new Float32Array(PARTICLE_COUNT)
    const sizes = new Float32Array(PARTICLE_COUNT)
    const randoms = new Float32Array(PARTICLE_COUNT)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Spherical distribution around origin
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 0.8 + Math.random() * 0.8

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)

      lifes[i] = Math.random() // stagger lifecycle
      sizes[i] = 0.5 + Math.random() * 1.5
      randoms[i] = Math.random()
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aLife', new THREE.BufferAttribute(lifes, 1))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1))

    const unis = {
      uTime: { value: 0 },
      uVelocity: { value: 0.4 },
      uSpread: { value: 1.5 },
      uDirection: { value: new THREE.Vector3(0, 0.2, 0) },
      uColorStart: { value: new THREE.Color('#a5b4fc') },
      uColorEnd: { value: new THREE.Color('#312e81') },
    }

    return { geometry: geo, uniforms: unis }
  }, [])

  useFrame((_state, delta) => {
    // Read pre-interpolated values from GSAP orchestrator
    const { currentVisualParams } = useEmotionStore.getState()
    const { particles } = currentVisualParams

    const [dx, dy, dz] = particles.direction

    // Update uniforms directly — interpolation handled centrally
    uniforms.uTime.value += delta
    uniforms.uVelocity.value = particles.velocity
    uniforms.uSpread.value = particles.spread
    uniforms.uDirection.value.set(dx, dy, dz)
    uniforms.uColorStart.value.set(particles.colorStart)
    uniforms.uColorEnd.value.set(particles.colorEnd)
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
