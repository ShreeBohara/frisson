import * as Tone from 'tone'

export function createSadnessSoundscape() {
  // Deep minor drone
  const drone = new Tone.PolySynth({
    voice: Tone.AMSynth,
    maxPolyphony: 4,
    options: {
      oscillator: { type: 'sine' },
      envelope: { attack: 4, decay: 2, sustain: 0.9, release: 5 },
    },
  })

  const droneFilter = new Tone.Filter(800, 'lowpass')
  const droneReverb = new Tone.Reverb({ decay: 8, wet: 0.7 })
  const droneVolume = new Tone.Volume(-10)

  drone.chain(droneFilter, droneReverb, droneVolume)

  // Subtle rain-like noise
  const noise = new Tone.Noise('pink')
  const noiseFilter = new Tone.AutoFilter({
    frequency: 0.1,
    baseFrequency: 400,
    octaves: 2,
  }).start()
  const noiseVolume = new Tone.Volume(-28)

  noise.chain(noiseFilter, noiseVolume)

  // Minor chord progression
  const chords = [
    ['A2', 'C3', 'E3'],
    ['D2', 'F3', 'A3'],
    ['E2', 'G3', 'B3'],
    ['A2', 'C3', 'E3'],
  ]
  let chordIndex = 0

  const droneLoop = new Tone.Loop((time) => {
    drone.triggerAttackRelease(chords[chordIndex % chords.length], '1m', time)
    chordIndex++
  }, '1m')

  return {
    nodes: [drone, droneFilter, droneReverb, droneVolume, noise, noiseFilter, noiseVolume],
    loops: [droneLoop],
    volume: droneVolume,
    start: () => {
      droneLoop.start(0)
      noise.start()
    },
    stop: () => {
      droneLoop.stop()
      noise.stop()
      drone.releaseAll()
    },
  }
}
