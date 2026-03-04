import * as Tone from 'tone'

export function createAngerSoundscape() {
  // Distorted bass pulse
  const bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.5 },
    filterEnvelope: {
      attack: 0.01,
      decay: 0.2,
      sustain: 0.3,
      release: 0.5,
      baseFrequency: 100,
      octaves: 3,
    },
  })

  const bassDistortion = new Tone.Distortion(0.6)
  const bassVolume = new Tone.Volume(-8)

  bass.chain(bassDistortion, bassVolume)

  // Aggressive noise hits
  const noise = new Tone.NoiseSynth({
    noise: { type: 'brown' },
    envelope: { attack: 0.005, decay: 0.2, sustain: 0, release: 0.1 },
  })

  const noiseFilter = new Tone.Filter(600, 'bandpass')
  const noiseVolume = new Tone.Volume(-16)

  noise.chain(noiseFilter, noiseVolume)

  // Low rumble
  const rumble = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 2, decay: 1, sustain: 0.8, release: 3 },
  })
  const rumbleVolume = new Tone.Volume(-14)
  rumble.chain(rumbleVolume)

  const bassLoop = new Tone.Loop((time) => {
    bass.triggerAttackRelease('C1', '8n', time)
  }, '4n')

  const noiseLoop = new Tone.Loop((time) => {
    noise.triggerAttackRelease('16n', time)
  }, '2n')

  const rumbleLoop = new Tone.Loop((time) => {
    rumble.triggerAttackRelease('E1', '2m', time)
  }, '2m')

  return {
    nodes: [bass, bassDistortion, bassVolume, noise, noiseFilter, noiseVolume, rumble, rumbleVolume],
    loops: [bassLoop, noiseLoop, rumbleLoop],
    volume: bassVolume,
    start: () => {
      bassLoop.start(0)
      noiseLoop.start(0)
      rumbleLoop.start(0)
    },
    stop: () => {
      bassLoop.stop()
      noiseLoop.stop()
      rumbleLoop.stop()
    },
  }
}
