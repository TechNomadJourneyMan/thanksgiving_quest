/** Tiny synthesized sound effects (no audio files needed). */
let ctx: AudioContext | null = null
let muted = false

export function setMuted(m: boolean) {
  muted = m
}

function audio(): AudioContext | null {
  if (muted) return null
  if (typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; delay?: number; vol?: number; slide?: number } = {}) {
  const ac = audio()
  if (!ac) return
  const { type = 'sine', delay = 0, vol = 0.12, slide } = opts
  const t0 = ac.currentTime + delay
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur)
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(gain).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

export const sfx = {
  click() {
    tone(660, 0.06, { type: 'triangle', vol: 0.06 })
  },
  correct() {
    tone(523, 0.12, { type: 'triangle' })
    tone(784, 0.18, { type: 'triangle', delay: 0.09 })
  },
  wrong() {
    tone(220, 0.25, { type: 'sawtooth', vol: 0.05, slide: 140 })
  },
  coin() {
    tone(988, 0.07, { type: 'square', vol: 0.04 })
    tone(1319, 0.14, { type: 'square', vol: 0.04, delay: 0.06 })
  },
  pop() {
    tone(420, 0.08, { type: 'sine', vol: 0.1, slide: 900 })
  },
  gobble() {
    for (let i = 0; i < 4; i++) tone(300 + (i % 2) * 90, 0.06, { type: 'square', vol: 0.04, delay: i * 0.07 })
  },
  achievement() {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, { type: 'triangle', delay: i * 0.08, vol: 0.09 }))
  },
  fanfare() {
    ;[392, 523, 659, 784, 659, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', delay: i * 0.11, vol: 0.1 }))
  },
}
