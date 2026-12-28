/**
 * A bhangra "chaal" played on a synthesised dhol, so there is no audio file to load.
 * Each number is the loudness of that step; the steps are swung.
 */
const DAGGA = [1, 0, 0, 0.5, 0, 0.9, 1, 0]
const TILLI = [0.9, 0, 0.6, 0.8, 0.9, 0, 0.7, 0.5]
const PAIR_SECONDS = 0.36
const SWING = 0.64

/** Starts the loop and returns a function that stops it. Call from a click. */
export function startDhol() {
  const audio = new AudioContext()
  const master = audio.createGain()
  master.gain.value = 0.7
  master.connect(audio.destination)

  const noise = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  const envelope = (at: number, loudness: number, length: number) => {
    const gain = audio.createGain()
    gain.gain.setValueAtTime(loudness, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + length)
    gain.connect(master)
    return gain
  }

  const dagga = (at: number, loudness: number) => {
    const drum = audio.createOscillator()
    drum.frequency.setValueAtTime(150, at)
    drum.frequency.exponentialRampToValueAtTime(58, at + 0.14)
    drum.connect(envelope(at, loudness, 0.34))
    drum.start(at)
    drum.stop(at + 0.36)
  }

  const tilli = (at: number, loudness: number) => {
    const slap = audio.createBufferSource()
    slap.buffer = noise
    const band = audio.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 2600
    band.Q.value = 1.4
    slap.connect(band).connect(envelope(at, loudness * 0.6, 0.07))
    slap.start(at)

    const ring = audio.createOscillator()
    ring.type = 'triangle'
    ring.frequency.value = 410
    ring.connect(envelope(at, loudness * 0.22, 0.09))
    ring.start(at)
    ring.stop(at + 0.1)
  }

  let step = 0
  let pairStart = audio.currentTime + 0.08
  const schedule = () => {
    while (pairStart < audio.currentTime + 0.4) {
      for (const [offset, at] of [
        [0, pairStart],
        [1, pairStart + PAIR_SECONDS * SWING],
      ]) {
        const index = (step + offset) % DAGGA.length
        if (DAGGA[index]) dagga(at, DAGGA[index])
        if (TILLI[index]) tilli(at, TILLI[index])
      }
      step = (step + 2) % DAGGA.length
      pairStart += PAIR_SECONDS
    }
  }
  schedule()
  const timer = window.setInterval(schedule, 120)

  return () => {
    window.clearInterval(timer)
    void audio.close()
  }
}
