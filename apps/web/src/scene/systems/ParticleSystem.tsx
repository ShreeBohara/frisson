"use client";

import { useFrame } from "@react-three/fiber";
import { type ReactElement, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { WorldParams } from "@/src/features/emotion/domain/types";

const MAX_PARTICLES = 8000;
const BOUNDS_RADIUS = 9;

type ParticleSystemProps = {
  worldRef: React.MutableRefObject<WorldParams>;
};

const randomInRange = (min: number, max: number): number => min + Math.random() * (max - min);

export const ParticleSystem = ({ worldRef }: ParticleSystemProps): ReactElement => {
  const pointsRef = useRef<THREE.Points>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(null);

  const positions = useMemo(() => new Float32Array(MAX_PARTICLES * 3), []);
  const velocities = useMemo(() => new Float32Array(MAX_PARTICLES * 3), []);

  useEffect(() => {
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const index = i * 3;
      positions[index + 0] = randomInRange(-4, 4);
      positions[index + 1] = randomInRange(-3.5, 3.5);
      positions[index + 2] = randomInRange(-4, 4);

      velocities[index + 0] = randomInRange(-0.04, 0.04);
      velocities[index + 1] = randomInRange(-0.04, 0.04);
      velocities[index + 2] = randomInRange(-0.04, 0.04);
    }
  }, [positions, velocities]);

  useFrame((_, delta) => {
    const world = worldRef.current;
    const count = Math.min(MAX_PARTICLES, Math.max(700, Math.round(world.particles.count)));

    const direction = world.particles.directionBias;
    const turbulence = world.particles.turbulence;
    const speed = world.particles.speed;

    const geometry = geometryRef.current;
    if (!geometry) {
      return;
    }

    for (let i = 0; i < count; i += 1) {
      const index = i * 3;
      velocities[index + 0] +=
        (direction[0] * 0.06 + randomInRange(-0.5, 0.5) * turbulence * 0.02) * delta * 60;
      velocities[index + 1] +=
        (direction[1] * 0.06 + randomInRange(-0.5, 0.5) * turbulence * 0.02) * delta * 60;
      velocities[index + 2] +=
        (direction[2] * 0.06 + randomInRange(-0.5, 0.5) * turbulence * 0.02) * delta * 60;

      positions[index + 0] += velocities[index + 0] * delta * speed;
      positions[index + 1] += velocities[index + 1] * delta * speed;
      positions[index + 2] += velocities[index + 2] * delta * speed;

      const x = positions[index + 0];
      const y = positions[index + 1];
      const z = positions[index + 2];

      if (x * x + y * y + z * z > BOUNDS_RADIUS * BOUNDS_RADIUS) {
        positions[index + 0] = randomInRange(-2.2, 2.2);
        positions[index + 1] = randomInRange(-2.2, 2.2);
        positions[index + 2] = randomInRange(-2.2, 2.2);
        velocities[index + 0] *= -0.35;
        velocities[index + 1] *= -0.35;
        velocities[index + 2] *= -0.35;
      }

      velocities[index + 0] *= 0.992;
      velocities[index + 1] *= 0.992;
      velocities[index + 2] *= 0.992;
    }

    geometry.setDrawRange(0, count);
    geometry.attributes.position.needsUpdate = true;

    const points = pointsRef.current;
    if (points && points.material instanceof THREE.PointsMaterial) {
      points.material.color.set(world.palette.accent);
      points.material.opacity = 0.35 + Math.min(0.45, world.particles.turbulence * 0.4);
      points.material.size = 0.014 + world.particles.speed * 0.008;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        blending={THREE.AdditiveBlending}
        color="#ffffff"
        depthWrite={false}
        opacity={0.45}
        size={0.02}
        sizeAttenuation
        transparent
      />
    </points>
  );
};
