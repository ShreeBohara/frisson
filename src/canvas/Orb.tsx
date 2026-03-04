import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEmotionStore } from '@/stores/useEmotionStore'
import { lerp } from '@/utils/lerp'

// ── GLSL Shaders ──

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmplitude;
  uniform float uFrequency;
  uniform float uSpeed;
  uniform float uOctaves;

  varying float vDisplacement;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;

  //
  // Simplex 3D noise (Ashima Arts)
  //
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  // Fractal Brownian Motion
  float fbm(vec3 p, float octaves) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;

    for (int i = 0; i < 6; i++) {
      if (float(i) >= octaves) break;
      value += amplitude * snoise(p * frequency);
      frequency *= 2.0;
      amplitude *= 0.5;
    }

    return value;
  }

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    // Animate noise input
    vec3 noisePos = position * uFrequency + vec3(
      sin(uTime * uSpeed * 0.7) * 0.3,
      cos(uTime * uSpeed * 0.5) * 0.3,
      sin(uTime * uSpeed * 0.3) * 0.3
    );

    // FBM displacement along normal
    float displacement = fbm(noisePos, uOctaves) * uAmplitude;
    vDisplacement = displacement;

    vec3 newPosition = position + normal * displacement;
    vPosition = newPosition;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform vec3 uColorAccent;
  uniform float uTime;

  varying float vDisplacement;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;

  void main() {
    // Map displacement to color blend
    float d = vDisplacement * 3.0 + 0.5;
    d = clamp(d, 0.0, 1.0);

    // Three-way color blend based on displacement
    vec3 col = mix(uColorSecondary, uColorPrimary, d);
    col = mix(col, uColorAccent, pow(d, 3.0));

    // Fresnel effect — edges glow brighter
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = 1.0 - abs(dot(viewDir, vNormal));
    fresnel = pow(fresnel, 3.0);
    col += uColorAccent * fresnel * 0.8;

    // Subtle pulsing emission
    float pulse = sin(uTime * 2.0) * 0.05 + 0.95;
    col *= pulse;

    // HDR output for bloom to pick up
    float luminance = dot(col, vec3(0.299, 0.587, 0.114));
    float bloomBoost = smoothstep(0.3, 0.8, luminance) * 1.2;

    gl_FragColor = vec4(col + col * bloomBoost, 1.0);
  }
`

/**
 * The central morphing orb with custom GLSL noise displacement.
 * Vertex shader displaces icosahedron vertices along normals using FBM noise.
 * Fragment shader blends emotion colors based on displacement + fresnel.
 */
export function Orb() {
  const meshRef = useRef<THREE.Mesh>(null)
  const timeRef = useRef(0)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.2 },
      uFrequency: { value: 1.0 },
      uOctaves: { value: 5.0 },
      uSpeed: { value: 0.2 },
      uColorPrimary: { value: new THREE.Color('#6366f1') },
      uColorSecondary: { value: new THREE.Color('#1e1b4b') },
      uColorAccent: { value: new THREE.Color('#a5b4fc') },
    }),
    [],
  )

  useFrame((state, delta) => {
    if (!meshRef.current) return

    timeRef.current += delta

    // Read pre-interpolated values from GSAP orchestrator
    const { currentVisualParams } = useEmotionStore.getState()
    const { displacement, colors } = currentVisualParams

    // Update uniforms directly — interpolation handled centrally by useEmotionTransition
    uniforms.uTime.value = timeRef.current
    uniforms.uAmplitude.value = displacement.amplitude
    uniforms.uFrequency.value = displacement.frequency
    uniforms.uOctaves.value = displacement.octaves
    uniforms.uSpeed.value = displacement.speed
    uniforms.uColorPrimary.value.set(colors.primary)
    uniforms.uColorSecondary.value.set(colors.secondary)
    uniforms.uColorAccent.value.set(colors.accent)

    // Gentle rotation
    meshRef.current.rotation.y += delta * 0.1
    meshRef.current.rotation.x += delta * 0.05

    // Subtle cursor follow
    const { x, y } = state.pointer
    meshRef.current.position.x = lerp(meshRef.current.position.x, x * 0.15, 0.02)
    meshRef.current.position.y = lerp(meshRef.current.position.y, y * 0.15, 0.02)
  })

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1, 128]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={false}
      />
    </mesh>
  )
}
