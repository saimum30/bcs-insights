import type { MotionGraphicId } from './studyBook'

export type SfxKind = 'swish' | 'swoosh' | 'pop' | 'select' | 'correct' | 'wrong' | 'chime'

export type SfxCue = {
  at: number
  kind: SfxKind
  gain?: number
}

const SFX_URLS: Record<SfxKind, string> = {
  swish: '/sfx/swish.wav',
  swoosh: '/sfx/swoosh.wav',
  pop: '/sfx/pop.wav',
  select: '/sfx/select.wav',
  correct: '/sfx/correct.wav',
  wrong: '/sfx/wrong.wav',
  chime: '/sfx/chime.wav',
}

// Balanced default gains so SFX feel crisp and cinematic without ever overpowering the voiceover
const DEFAULT_GAIN: Record<SfxKind, number> = {
  swish: 0.22,
  swoosh: 0.24,
  pop: 0.16,
  select: 0.14,
  correct: 0.24,
  wrong: 0.2,
  chime: 0.2,
}

export const MOTION_SFX_CUES: Record<MotionGraphicId, readonly SfxCue[]> = {
  'number-classification': [
    { at: 0.2, kind: 'pop' },
    { at: 5.3, kind: 'select' },
    { at: 6.3, kind: 'select' },
    { at: 8.0, kind: 'swoosh' },
    { at: 26.1, kind: 'pop' },
    { at: 27.7, kind: 'pop' },
    { at: 29.7, kind: 'pop' },
    { at: 32.1, kind: 'pop' },
    { at: 36.0, kind: 'swoosh' },
    { at: 41.0, kind: 'select' },
    { at: 44.6, kind: 'chime' },
    { at: 53.0, kind: 'swish' },
    { at: 61.0, kind: 'swoosh' },
    { at: 74.3, kind: 'pop' },
    { at: 79.3, kind: 'pop' },
    { at: 87.8, kind: 'pop' },
    { at: 95.0, kind: 'select' },
    { at: 104.0, kind: 'swoosh' },
    { at: 108.0, kind: 'wrong' },
    { at: 119.0, kind: 'select' },
    { at: 130.0, kind: 'swish' },
    { at: 136.0, kind: 'correct' },
    { at: 140.0, kind: 'select' },
    { at: 144.0, kind: 'swoosh' },
    { at: 159.5, kind: 'swish' },
    { at: 160.6, kind: 'pop' },
    { at: 163.6, kind: 'pop' },
    { at: 165.2, kind: 'pop' },
    { at: 169.6, kind: 'wrong' },
    { at: 175.0, kind: 'swoosh' },
    { at: 179.3, kind: 'select' },
    { at: 181.3, kind: 'select' },
    { at: 183.6, kind: 'select' },
    { at: 190.0, kind: 'swish' },
    { at: 199.5, kind: 'swoosh' },
    { at: 200.5, kind: 'pop' },
    { at: 202.2, kind: 'pop' },
    { at: 203.8, kind: 'pop' },
    { at: 231.0, kind: 'swoosh' },
    { at: 241.0, kind: 'swish' },
    { at: 241.6, kind: 'pop' },
    { at: 248.5, kind: 'pop' },
    { at: 255.8, kind: 'pop' },
    { at: 263.5, kind: 'swish' },
    { at: 265.2, kind: 'select' },
    { at: 274.6, kind: 'select' },
    { at: 285.0, kind: 'swoosh' },
    { at: 285.8, kind: 'chime' },
  ],
  'place-value': [
    { at: 4.0, kind: 'swish', gain: 0.16 },
    { at: 10.2, kind: 'chime' },
    { at: 14.5, kind: 'swoosh' },
    { at: 17.0, kind: 'pop' },
    { at: 20.6, kind: 'pop' },
    { at: 24.0, kind: 'pop' },
    { at: 27.6, kind: 'pop' },
    { at: 32.5, kind: 'swoosh' },
    { at: 43.0, kind: 'select' },
    { at: 50.0, kind: 'select' },
    { at: 57.0, kind: 'select' },
    { at: 64.0, kind: 'correct' },
    { at: 70.0, kind: 'swoosh' },
    { at: 77.2, kind: 'pop' },
    { at: 79.0, kind: 'pop' },
    { at: 80.8, kind: 'pop' },
    { at: 82.4, kind: 'select' },
    { at: 85.2, kind: 'correct' },
    { at: 89.5, kind: 'swoosh' },
    { at: 94.8, kind: 'pop' },
    { at: 96.8, kind: 'pop' },
    { at: 98.8, kind: 'pop' },
    { at: 103.5, kind: 'wrong' },
    { at: 111.5, kind: 'select' },
    { at: 115.2, kind: 'select' },
    { at: 118.5, kind: 'select' },
    { at: 123.5, kind: 'correct' },
  ],
  'largest-smallest': [
    { at: 0.8, kind: 'pop' },
    { at: 7.2, kind: 'select' },
    { at: 13.5, kind: 'swoosh' },
    { at: 22.0, kind: 'swish', gain: 0.18 },
    { at: 28.4, kind: 'correct' },
    { at: 33.0, kind: 'swoosh' },
    { at: 42.5, kind: 'pop' },
    { at: 45.5, kind: 'wrong' },
    { at: 55.0, kind: 'swoosh' },
    { at: 63.5, kind: 'swish', gain: 0.18 },
    { at: 71.5, kind: 'correct' },
    { at: 77.0, kind: 'swoosh' },
    { at: 84.5, kind: 'pop' },
    { at: 88.0, kind: 'pop' },
    { at: 91.5, kind: 'correct' },
    { at: 96.0, kind: 'swoosh' },
    { at: 97.2, kind: 'select' },
    { at: 104.2, kind: 'select' },
    { at: 108.5, kind: 'chime' },
  ],
  'prime-numbers': [
    { at: 4.2, kind: 'select' },
    { at: 9.2, kind: 'pop' },
    { at: 15.5, kind: 'swoosh' },
    { at: 17.5, kind: 'pop' },
    { at: 23.8, kind: 'chime' },
    { at: 30.8, kind: 'select' },
    { at: 39.0, kind: 'swoosh' },
    { at: 50.0, kind: 'chime' },
    { at: 57.0, kind: 'pop' },
    { at: 63.0, kind: 'pop' },
    { at: 67.5, kind: 'pop' },
    { at: 71.0, kind: 'pop' },
    { at: 77.0, kind: 'swoosh' },
    { at: 79.0, kind: 'pop' },
    { at: 81.2, kind: 'pop' },
    { at: 83.2, kind: 'pop' },
    { at: 89.0, kind: 'swoosh' },
    { at: 91.5, kind: 'select' },
    { at: 100.5, kind: 'select' },
    { at: 110.0, kind: 'swoosh' },
    { at: 121.0, kind: 'correct' },
    { at: 133.5, kind: 'wrong' },
  ],
  'even-odd-rules': [
    { at: 0.7, kind: 'pop' },
    { at: 15.0, kind: 'swoosh' },
    { at: 24.5, kind: 'select' },
    { at: 34.2, kind: 'select' },
    { at: 40.0, kind: 'swoosh' },
    { at: 42.5, kind: 'pop' },
    { at: 47.5, kind: 'pop' },
    { at: 54.5, kind: 'pop' },
    { at: 59.0, kind: 'swoosh' },
    { at: 60.5, kind: 'select' },
    { at: 67.0, kind: 'select' },
    { at: 74.0, kind: 'chime' },
    { at: 86.0, kind: 'swoosh' },
    { at: 99.5, kind: 'select' },
    { at: 105.0, kind: 'wrong' },
    { at: 109.5, kind: 'wrong' },
    { at: 113.5, kind: 'correct' },
  ],
}

class MotionSfxEngine {
  private ctx: AudioContext | null = null
  private buffers = new Map<SfxKind, AudioBuffer>()
  private loading = new Map<SfxKind, Promise<void>>()

  private ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) this.ctx = new AudioCtx()
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  preloadAll() {
    const ctx = this.ensureContext()
    if (!ctx) return
    ;(Object.keys(SFX_URLS) as SfxKind[]).forEach(kind => {
      if (this.buffers.has(kind) || this.loading.has(kind)) return
      const p = fetch(SFX_URLS[kind])
        .then(res => res.arrayBuffer())
        .then(arr => ctx.decodeAudioData(arr))
        .then(buf => {
          this.buffers.set(kind, buf)
        })
        .catch(() => {})
      this.loading.set(kind, p)
    })
  }

  play(kind: SfxKind, masterVolume: number, gainOverride?: number) {
    if (masterVolume <= 0) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const buf = this.buffers.get(kind)
    if (!buf) {
      this.preloadAll()
      return
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const gain = ctx.createGain()
    gain.gain.value = (gainOverride ?? DEFAULT_GAIN[kind]) * masterVolume
    src.connect(gain)
    gain.connect(ctx.destination)
    src.start(0)
  }
}

export const motionSfx = new MotionSfxEngine()
