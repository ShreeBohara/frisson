import * as Tone from 'tone'

export function createNeutralSoundscape() {
  // Warm ambient pad — gentle and meditative
  const pad = new Tone.PolySynth({
    voice: Tone.Synth,
    maxPolyphony: 4,
    options: {
      oscillator: { type: 'sine' },
      envelope: { attack: 4, decay: 2, sustain: 0.8, release: 5 },
    },
  })

  const padFilter = new Tone.Filter(1200, 'lowpass')
  const padReverb = new Tone.Reverb({ decay: 6, wet: 0.6 })
  const padVolume = new Tone.Volume(-14)

  pad.chain(padFilter, padReverb, padVolume)

  // Very quiet white noise for texture
  const noise = new Tone.Noise('white')
  const noiseFilter = new Tone.Filter(800, 'lowpass')
  const noiseVolume = new Tone.Volume(-34)

  noise.chain(noiseFilter, noiseVolume)

  // Slow breathing chord
  const padLoop = new Tone.Loop((time) => {
    pad.triggerAttackRelease(['C3', 'G3', 'C4', 'E4'], '2m', time)
  }, '2m')

  return {
    nodes: [pad, padFilter, padReverb, padVolume, noise, noiseFilter, noiseVolume],
    loops: [padLoop],
    volume: padVolume,
    start: () => {
      padLoop.start(0)
      noise.start()
    },
    stop: () => {
      padLoop.stop()
      noise.stop()
      pad.releaseAll()
    },
  }
}
