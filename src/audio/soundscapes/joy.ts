import * as Tone from 'tone'

export function createJoySoundscape() {
  // Warm major key pad
  const pad = new Tone.PolySynth({
    voice: Tone.FMSynth,
    maxPolyphony: 4,
    options: {
      oscillator: { type: 'sine' },
      envelope: { attack: 2, decay: 1, sustain: 0.8, release: 3 },
      modulationIndex: 1.5,
    },
  })

  const padFilter = new Tone.Filter(2000, 'lowpass')
  const padReverb = new Tone.Reverb({ decay: 4, wet: 0.5 })
  const padVolume = new Tone.Volume(-12)

  pad.chain(padFilter, padReverb, padVolume)

  // Bright arpeggiated melody
  const arp = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.1, release: 0.5 },
  })

  const arpDelay = new Tone.FeedbackDelay('8n', 0.3)
  const arpReverb = new Tone.Reverb({ decay: 3, wet: 0.4 })
  const arpVolume = new Tone.Volume(-18)

  arp.chain(arpDelay, arpReverb, arpVolume)

  // Major pentatonic notes
  const notes = ['C4', 'E4', 'G4', 'A4', 'C5', 'E5']

  const padLoop = new Tone.Loop((time) => {
    pad.triggerAttackRelease(['C3', 'E3', 'G3', 'B3'], '2n', time)
  }, '2n')

  const arpPattern = new Tone.Pattern(
    (time, note) => {
      arp.triggerAttackRelease(note, '16n', time)
    },
    notes,
    'up',
  )
  arpPattern.interval = '8n'

  return {
    nodes: [pad, padFilter, padReverb, padVolume, arp, arpDelay, arpReverb, arpVolume],
    loops: [padLoop, arpPattern],
    volume: padVolume,
    start: () => {
      padLoop.start(0)
      arpPattern.start(0)
    },
    stop: () => {
      padLoop.stop()
      arpPattern.stop()
      pad.releaseAll()
    },
  }
}
