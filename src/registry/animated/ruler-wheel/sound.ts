import type { RulerWheelSoundProfile } from "./types"

export interface RulerWheelSoundConfig {
  profile: RulerWheelSoundProfile
  enabled: boolean
  volume: number
  haptics: boolean
}

export interface RulerWheelSoundController {
  unlock: () => void
  setConfig: (config: Partial<RulerWheelSoundConfig>) => void
  playTick: (isMajor: boolean, velocity?: number) => void
  playSelect: () => void
  destroy: () => void
}

const NOISE_BUFFER_DURATION_SEC = 0.04

export function createRulerWheelSoundController(
  initial: Partial<RulerWheelSoundConfig> = {}
): RulerWheelSoundController {
  let ctx: AudioContext | null = null
  let noiseBuffer: AudioBuffer | null = null
  let lastPlayMs = 0

  const config: RulerWheelSoundConfig = {
    profile: initial.profile ?? "knob",
    enabled: initial.enabled ?? initial.profile !== false,
    volume: initial.volume ?? 0.85,
    haptics: initial.haptics ?? true,
  }

  const ensureContext = (): AudioContext | null => {
    if (typeof window === "undefined") return null
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (AudioCtx) {
        ctx = new AudioCtx()
      }
    }
    if (ctx && !noiseBuffer) {
      const length = Math.max(
        1,
        Math.floor(ctx.sampleRate * NOISE_BUFFER_DURATION_SEC)
      )
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, 2.2)
        data[i] = (Math.random() * 2 - 1) * env
      }
      noiseBuffer = buffer
    }
    return ctx
  }

  const unlock = () => {
    if (!config.enabled || config.profile === false) return
    const audioCtx = ensureContext()
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {})
    }
  }

  const triggerHaptic = (pattern: number | number[]) => {
    if (!config.haptics) return
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      try {
        navigator.vibrate(pattern)
      } catch {
        // Ignore unsupported haptic environments (e.g. iOS Safari)
      }
    }
  }

  const playNoiseSnap = (
    audioCtx: AudioContext,
    now: number,
    centerFreq: number,
    q: number,
    gainAmount: number,
    duration: number
  ) => {
    if (!noiseBuffer) return
    const source = audioCtx.createBufferSource()
    source.buffer = noiseBuffer

    const filter = audioCtx.createBiquadFilter()
    filter.type = "bandpass"
    filter.frequency.setValueAtTime(centerFreq, now)
    filter.Q.setValueAtTime(q, now)

    const gain = audioCtx.createGain()
    gain.gain.setValueAtTime(Math.max(0.0001, gainAmount), now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(audioCtx.destination)

    source.start(now, 0, Math.min(duration, NOISE_BUFFER_DURATION_SEC))
  }

  const playTick = (isMajor: boolean, velocity = 0.2) => {
    if (!config.enabled || config.profile === false) return

    const nowMs = performance.now()
    if (nowMs - lastPlayMs < (isMajor ? 18 : 14)) return
    lastPlayMs = nowMs

    triggerHaptic(isMajor ? 8 : 3)

    const audioCtx = ensureContext()
    if (!audioCtx || audioCtx.state === "suspended") return

    const now = audioCtx.currentTime
    const speedFactor = Math.min(Math.abs(velocity) * 0.45, 1.4)
    const pitchMod = 1 + speedFactor * 0.18
    const baseGain =
      config.volume * (isMajor ? 1.0 : 0.32) * (0.75 + speedFactor * 0.25)

    if (config.profile === "knob") {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime((isMajor ? 195 : 260) * pitchMod, now)
      osc.frequency.exponentialRampToValueAtTime(
        isMajor ? 48 : 75,
        now + (isMajor ? 0.032 : 0.018)
      )

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(baseGain * 0.65, now + 0.0015)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (isMajor ? 0.036 : 0.02)
      )

      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + (isMajor ? 0.038 : 0.022))

      playNoiseSnap(
        audioCtx,
        now,
        isMajor ? 2400 : 3400,
        isMajor ? 3.5 : 5.0,
        baseGain * 0.5,
        0.012
      )
    } else if (config.profile === "wheel") {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime((isMajor ? 520 : 740) * pitchMod, now)
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.016)

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(baseGain * 0.6, now + 0.001)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)

      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.02)

      playNoiseSnap(
        audioCtx,
        now,
        isMajor ? 1850 : 2800,
        4.2,
        baseGain * 0.6,
        0.01
      )
    } else if (config.profile === "camera") {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = "square"

      const filter = audioCtx.createBiquadFilter()
      filter.type = "bandpass"
      filter.frequency.setValueAtTime((isMajor ? 1450 : 2100) * pitchMod, now)
      filter.Q.setValueAtTime(6.0, now)

      osc.frequency.setValueAtTime((isMajor ? 980 : 1380) * pitchMod, now)
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.012)

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(baseGain * 0.4, now + 0.0008)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.016)

      playNoiseSnap(audioCtx, now, 4200 * pitchMod, 6.0, baseGain * 0.7, 0.008)
    }
  }

  const playSelect = () => {
    if (!config.enabled || config.profile === false) return
    triggerHaptic([12, 25, 18])

    const audioCtx = ensureContext()
    if (!audioCtx || audioCtx.state === "suspended") return

    const now = audioCtx.currentTime
    const osc1 = audioCtx.createOscillator()
    const osc2 = audioCtx.createOscillator()
    const gain = audioCtx.createGain()

    osc1.type = "triangle"
    osc2.type = "sine"

    osc1.frequency.setValueAtTime(320, now)
    osc1.frequency.exponentialRampToValueAtTime(110, now + 0.025)
    osc1.frequency.setValueAtTime(640, now + 0.028)
    osc1.frequency.exponentialRampToValueAtTime(260, now + 0.065)

    osc2.frequency.setValueAtTime(960, now + 0.028)
    osc2.frequency.exponentialRampToValueAtTime(480, now + 0.065)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(config.volume * 0.5, now + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(audioCtx.destination)

    osc1.start(now)
    osc2.start(now + 0.028)
    osc1.stop(now + 0.075)
    osc2.stop(now + 0.075)
  }

  const setConfig = (next: Partial<RulerWheelSoundConfig>) => {
    if (next.profile !== undefined) config.profile = next.profile
    if (next.enabled !== undefined) config.enabled = next.enabled
    if (next.volume !== undefined) config.volume = next.volume
    if (next.haptics !== undefined) config.haptics = next.haptics
  }

  const destroy = () => {
    noiseBuffer = null
    if (ctx) {
      ctx.close().catch(() => {})
      ctx = null
    }
  }

  return {
    unlock,
    setConfig,
    playTick,
    playSelect,
    destroy,
  }
}
