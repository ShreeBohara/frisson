import * as Tone from 'tone'

export function createFearSoundscape() {
  // Tension drone — dissonant interval
  const drone = new Tone.PolySynth({
    voice: Tone.Synth,
    maxPolyphony: 3,
    options: {
      oscillator: { type: 'sine' },
      envelope: { attack: 3, decay: 2, sustain: 0.9, release: 4 },
    },
  })

  const droneFilter = new Tone.Filter(500, 'lowpass')
  const droneReverb = new Tone.Reverb({ decay: 6, wet: 0.8 })
  const droneVolume = new Tone.Volume(-12)

  drone.chain(droneFilter, droneReverb, droneVolume)

  // Heartbeat pulse
  const heartbeat = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 4,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 },
  })
  const heartbeatVolume = new Tone.Volume(-18)
  heartbeat.chain(heartbeatVolume)

  // Subsonic rumble
  const sub = new Tone.Noise('brown')
  const subFilter = new Tone.Filter(80, 'lowpass')
  const subLFO = new Tone.LFO(0.2, 0, 1).start()
  const subVolume = new Tone.Volume(-20)
  subLFO.connect(subFilter.frequency)

  sub.chain(subFilter, subVolume)

  const droneLoop = new Tone.Loop((time) => {
    drone.triggerAttackRelease(['B1', 'F2', 'Bb2'], '2m', time)
  }, '2m')

  // Double heartbeat pattern (lub-dub)
  const heartbeatLoop = new Tone.Sequence(
    (time, note) => {
      if (note) heartbeat.triggerAttackRelease(note, time)
    },
    ['C1', 'C1', null, null, null, null, null, null],
    '8n',
  )

  return {
    nodes: [drone, droneFilter, droneReverb, droneVolume, heartbeat, heartbeatVolume, sub, subFilter, subVolume],
    loops: [droneLoop, heartbeatLoop],
    volume: droneVolume,
    start: () => {
      droneLoop.start(0)
      heartbeatLoop.start(0)
      sub.start()
    },
    stop: () => {
      droneLoop.stop()
      heartbeatLoop.stop()
      sub.stop()
      drone.releaseAll()
    },
  }
}
