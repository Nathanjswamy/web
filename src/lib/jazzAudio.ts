export type JazzAudio = {
  start: () => Promise<void>
  setMuted: (muted: boolean) => void
  playPour: () => void
  playIce: () => void
  playRimshot: () => void
  playClink: () => void
  playFlourish: () => void
  stop: () => void
}

export function createJazzAudio(): JazzAudio {
  const context = new window.AudioContext()
  const master = context.createGain()
  master.gain.value = 0.16
  master.connect(context.destination)

  let beat = 0
  let loop: number | null = null

  const tone = (
    frequency: number,
    duration: number,
    level: number,
    type: OscillatorType,
    startAt = context.currentTime,
  ) => {
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, startAt)
    envelope.gain.setValueAtTime(0.0001, startAt)
    envelope.gain.exponentialRampToValueAtTime(level, startAt + 0.018)
    envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
    oscillator.connect(envelope)
    envelope.connect(master)
    oscillator.start(startAt)
    oscillator.stop(startAt + duration + 0.03)
  }

  const noise = (duration: number, level: number, cutoff: number) => {
    const length = Math.max(1, Math.floor(context.sampleRate * duration))
    const buffer = context.createBuffer(1, length, context.sampleRate)
    const channel = buffer.getChannelData(0)
    for (let index = 0; index < length; index += 1) {
      channel[index] = (Math.random() * 2 - 1) * (1 - index / length)
    }
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const envelope = context.createGain()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    envelope.gain.setValueAtTime(level, context.currentTime)
    envelope.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration)
    source.buffer = buffer
    source.connect(filter)
    filter.connect(envelope)
    envelope.connect(master)
    source.start()
    source.stop(context.currentTime + duration)
  }

  const tick = () => {
    const bassline = [55, 65.41, 73.42, 65.41, 58.27, 69.3, 77.78, 69.3]
    tone(bassline[beat % bassline.length], 0.23, 0.14, 'triangle')
    if (beat % 4 === 0) {
      const chord = beat % 8 === 0 ? [220, 261.63, 329.63] : [196, 246.94, 293.66]
      chord.forEach((note) => tone(note, 0.62, 0.025, 'sine'))
    }
    if (beat % 4 === 1 || beat % 4 === 3) noise(0.11, 0.035, 1800)
    beat += 1
  }

  return {
    async start() {
      await context.resume()
      if (loop !== null) return
      beat = 0
      tick()
      loop = window.setInterval(tick, 60000 / 110)
    },
    setMuted(muted) {
      master.gain.setTargetAtTime(muted ? 0 : 0.16, context.currentTime, 0.035)
    },
    playPour() {
      noise(0.32, 0.055, 820)
    },
    playIce() {
      tone(1046.5, 0.11, 0.12, 'sine')
      tone(783.99, 0.2, 0.1, 'sine', context.currentTime + 0.08)
    },
    playRimshot() {
      noise(0.19, 0.11, 2800)
      tone(180, 0.12, 0.08, 'triangle')
    },
    playClink() {
      tone(880, 0.32, 0.12, 'sine')
      tone(1174.66, 0.28, 0.09, 'sine', context.currentTime + 0.035)
    },
    playFlourish() {
      ;[261.63, 329.63, 392, 523.25].forEach((note, index) => {
        tone(note, 0.42, 0.055, 'sine', context.currentTime + index * 0.09)
      })
      tone(130.81, 0.55, 0.12, 'triangle')
    },
    stop() {
      if (loop !== null) window.clearInterval(loop)
      loop = null
      void context.close()
    },
  }
}
