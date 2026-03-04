import * as Tone from 'tone'

export function createSurpriseSoundscape() {
  // Bright bell-like plucks
  const bell = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 1.5, sustain: 0, release: 1 },
  })

  const bellReverb = new Tone.Reverb({ decay: 5, wet: 0.6 })
  const bellVolume = new Tone.Volume(-14)

  bell.chain(bellReverb, bellVolume)

  // Rising shimmer pad
  const shimmer = new Tone.PolySynth({
    voice: Tone.FMSynth,
    maxPolyphony: 4,
    options: {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.5, decay: 1, sustain: 0.6, release: 2 },
      modulationIndex: 3,
    },
  })

  const shimmerFilter = new Tone.AutoFilter({
    frequency: 0.5,
    baseFrequency: 1000,
    octaves: 3,
  }).start()
  const shimmerReverb = new Tone.Reverb({ decay: 4, wet: 0.5 })
  const shimmerVolume = new Tone.Volume(-16)

  shimmer.chain(shimmerFilter, shimmerReverb, shimmerVolume)

  // Sparkle notes
  const sparkleNotes = ['E5', 'G5', 'B5', 'C6', 'E6']

  const bellPattern = new Tone.Pattern(
    (time, note) => {
      bell.triggerAttackRelease(note, '8n', time)
    },
    sparkleNotes,
    'random',
  )
  bellPattern.interval = '4n'

  const shimmerLoop = new Tone.Loop((time) => {
    shimmer.triggerAttackRelease(['C4', 'E4', 'G4', 'B4'], '1m', time)
  }, '1m')

  return {
    nodes: [bell, bellReverb, bellVolume, shimmer, shimmerFilter, shimmerReverb, shimmerVolume],
    loops: [bellPattern, shimmerLoop],
    volume: bellVolume,
    start: () => {
      bellPattern.start(0)
      shimmerLoop.start(0)
    },
    stop: () => {
      bellPattern.stop()
      shimmerLoop.stop()
      shimmer.releaseAll()
    },
  }
}
