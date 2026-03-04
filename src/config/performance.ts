import type { DeviceCapabilities, DeviceTier } from '@/types/scene'
import { PARTICLES, ORB } from './constants'

const TIER_CONFIGS: Record<DeviceTier, Omit<DeviceCapabilities, 'tier' | 'hasWebGPU'>> = {
  high: {
    maxParticles: PARTICLES.highTier,
    postProcessingQuality: 'full',
    geometryDetail: ORB.detail,
  },
  mid: {
    maxParticles: PARTICLES.midTier,
    postProcessingQuality: 'reduced',
    geometryDetail: 64,
  },
  low: {
    maxParticles: PARTICLES.lowTier,
    postProcessingQuality: 'minimal',
    geometryDetail: 32,
  },
}

export async function detectDeviceCapabilities(): Promise<DeviceCapabilities> {
  const hasWebGPU = 'gpu' in navigator

  let tier: DeviceTier = 'low'

  if (hasWebGPU) {
    try {
      const adapter = await navigator.gpu.requestAdapter()
      if (adapter) {
        // requestAdapterInfo may not exist in all type definitions
        const info = await (adapter as any).requestAdapterInfo?.() ?? adapter.info
        // Discrete GPUs get high tier, integrated get mid tier
        const description = ((info?.description ?? info?.device ?? '') as string).toLowerCase()
        const isDiscrete =
          description.includes('nvidia') ||
          description.includes('radeon') ||
          description.includes('geforce') ||
          description.includes('amd')
        tier = isDiscrete ? 'high' : 'mid'
      }
    } catch {
      tier = 'mid' // WebGPU exists but adapter failed — still mid tier
    }
  }

  return {
    tier,
    hasWebGPU,
    ...TIER_CONFIGS[tier],
  }
}
