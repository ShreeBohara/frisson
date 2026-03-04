export type DeviceTier = 'high' | 'mid' | 'low'

export interface DeviceCapabilities {
  tier: DeviceTier
  hasWebGPU: boolean
  maxParticles: number
  postProcessingQuality: 'full' | 'reduced' | 'minimal'
  geometryDetail: number
}

export interface SceneConfig {
  camera: {
    position: [number, number, number]
    fov: number
  }
  orb: {
    radius: number
    detail: number
  }
}
