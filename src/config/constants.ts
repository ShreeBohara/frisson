/** Camera configuration */
export const CAMERA = {
  position: [0, 0, 5] as [number, number, number],
  fov: 45,
  near: 0.1,
  far: 100,
  /** Subtle FOV oscillation for "breathing" effect */
  fovBreathingRange: 1.0,   // +/- degrees
  fovBreathingSpeed: 0.125, // cycles per second (8s period)
}

/** Orb geometry */
export const ORB = {
  radius: 1.0,
  /** Icosahedron subdivisions - high for smooth displacement */
  detail: 128,
  /** How much the orb follows the cursor (0 = none, 1 = full) */
  cursorFollow: 0.05,
}

/** Particle system defaults */
export const PARTICLES = {
  /** Counts per device tier */
  highTier: 500_000,
  midTier: 100_000,
  lowTier: 10_000,
  /** Lifetime range in seconds */
  minLifetime: 1.0,
  maxLifetime: 4.0,
  /** Size range */
  minSize: 0.005,
  maxSize: 0.02,
  /** Cursor repulsion radius */
  cursorRepulsionRadius: 0.5,
  cursorRepulsionStrength: 0.3,
}

/** Post-processing */
export const POST_PROCESSING = {
  /** Film grain - always subtle */
  noiseOpacity: 0.03,
  /** Bloom kernel size */
  bloomKernelSize: 3,
}

/** Idle state */
export const IDLE = {
  /** Seconds of no input before entering idle mode */
  timeout: 30,
  /** Placeholder text prompts that cycle */
  prompts: [
    'What are you feeling?',
    'Type something...',
    'How was your day?',
    'Tell me a memory...',
    'What excites you?',
    'What worries you?',
  ],
  /** Seconds between prompt changes */
  promptCycleInterval: 5,
}

/** Loading sequence timing (seconds) */
export const LOADING = {
  particleGatherDuration: 3.0,
  orbFormDuration: 2.0,
  inputFadeInDelay: 1.0,
}
