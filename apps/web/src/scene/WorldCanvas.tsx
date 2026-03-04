"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { type ReactElement, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { emotionPresets } from "@/src/features/emotion/domain/presets";
import type { EmotionVector, QualityTier, WorldParams } from "@/src/features/emotion/domain/types";
import {
  resolveWorldParams,
  stepWorldParams,
  suggestQualityTier,
} from "@/src/scene/director/EmotionDirector";
import {
  createEmotionOrbMaterial,
  updateEmotionOrbMaterial,
} from "@/src/scene/materials/EmotionOrbMaterial";
import { ParticleSystem } from "@/src/scene/systems/ParticleSystem";

type WorldCanvasProps = {
  vector: EmotionVector;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  isIdle: boolean;
  onAutoQuality: (tier: QualityTier) => void;
};

type SceneContentProps = {
  target: WorldParams;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  onAutoQuality: (tier: QualityTier) => void;
};

const SceneContent = ({
  target,
  qualityTier,
  reducedMotion,
  onAutoQuality,
}: SceneContentProps): ReactElement => {
  const meshRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const worldRef = useRef<WorldParams>(emotionPresets.neutral);
  const targetRef = useRef<WorldParams>(target);
  const material = useMemo(
    () => createEmotionOrbMaterial(target.palette.accent),
    [target.palette.accent],
  );

  const fpsSamplesRef = useRef<number[]>([]);
  const lastQualityEvalRef = useRef(0);

  const { camera } = useThree();

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state, delta) => {
    worldRef.current = stepWorldParams(
      worldRef.current,
      targetRef.current,
      delta,
      reducedMotion ? 2.6 : 5.2,
    );

    const world = worldRef.current;

    if (meshRef.current) {
      meshRef.current.scale.setScalar(world.orb.scale);
      meshRef.current.rotation.y += delta * 0.24;
      meshRef.current.position.x = state.pointer.x * 0.11;
      meshRef.current.position.y = state.pointer.y * 0.07;
    }

    updateEmotionOrbMaterial(material, {
      time: state.clock.elapsedTime,
      displacement: world.orb.displacement,
      pulse: world.orb.pulseHz,
      hueShift: world.orb.hueShift,
      intensity: world.postFx.bloom,
      baseColor: world.palette.accent,
    });

    camera.position.x = state.pointer.x * 0.12;
    camera.position.y = state.pointer.y * 0.08;
    camera.position.z = world.camera.distance;
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = world.camera.fov;
      camera.updateProjectionMatrix();
    } else {
      camera.updateProjectionMatrix();
    }

    const fps = 1 / Math.max(0.0001, delta);
    fpsSamplesRef.current.push(fps);
    if (fpsSamplesRef.current.length > 90) {
      fpsSamplesRef.current.shift();
    }

    if (state.clock.elapsedTime - lastQualityEvalRef.current > 1.3) {
      const averageFps =
        fpsSamplesRef.current.reduce((sum, value) => sum + value, 0) /
        Math.max(1, fpsSamplesRef.current.length);
      const suggested = suggestQualityTier(averageFps, qualityTier);
      if (suggested !== qualityTier) {
        onAutoQuality(suggested);
      }
      lastQualityEvalRef.current = state.clock.elapsedTime;
    }

    if (lightRef.current) {
      lightRef.current.color.set(world.palette.accent);
      lightRef.current.intensity = 1.1 + world.postFx.bloom * 0.35;
    }
  });

  return (
    <>
      <ambientLight intensity={0.34} />
      <directionalLight
        ref={lightRef}
        color={target.palette.accent}
        intensity={1.3}
        position={[3, 4, 2]}
      />
      <pointLight color={target.palette.accent} intensity={2.1} position={[0, 0, 1.5]} />
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.2, 32]} />
        <primitive attach="material" object={material} />
      </mesh>

      <ParticleSystem worldRef={worldRef} />

      <EffectComposer multisampling={0}>
        <Bloom
          intensity={target.postFx.bloom}
          luminanceSmoothing={0.94}
          luminanceThreshold={0.1}
          mipmapBlur
        />
        <ChromaticAberration
          offset={new THREE.Vector2(target.postFx.aberration, target.postFx.aberration)}
          radialModulation
        />
        <Vignette darkness={target.postFx.vignette} offset={0.18} />
        <Noise opacity={target.postFx.grain} premultiply />
      </EffectComposer>
    </>
  );
};

export const WorldCanvas = ({
  vector,
  qualityTier,
  reducedMotion,
  isIdle,
  onAutoQuality,
}: WorldCanvasProps): ReactElement => {
  const target = useMemo(
    () => resolveWorldParams(vector, qualityTier, reducedMotion, isIdle),
    [vector, qualityTier, reducedMotion, isIdle],
  );

  return (
    <Canvas
      camera={{ fov: 45, near: 0.1, far: 80, position: [0, 0, 4.7] }}
      className="frisson-canvas"
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      performance={{ min: 0.5 }}
    >
      <color args={[target.palette.bgA]} attach="background" />
      <SceneContent
        onAutoQuality={onAutoQuality}
        qualityTier={qualityTier}
        reducedMotion={reducedMotion}
        target={target}
      />
    </Canvas>
  );
};
