import type { MacToastSoundType } from "./types"

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext
}

/**
 * Lightweight Web Audio synthesizer for macOS Sequoia-style notification cues.
 */
class MacToastSoundEngine {
  private ctx: AudioContext | null = null
  private enabled = true

  setEnabled(value: boolean): void {
    this.enabled = value
  }

  isEnabled(): boolean {
    return this.enabled
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as WindowWithWebkitAudio).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {})
    }

    return this.ctx
  }

  private playTone(
    ctx: AudioContext,
    frequency: number,
    startTime: number,
    duration: number,
    type: OscillatorType = "sine",
    maxGain = 0.07
  ): void {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(frequency, startTime)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.exponentialRampToValueAtTime(maxGain, startTime + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.onended = () => {
      osc.disconnect()
      gain.disconnect()
    }

    osc.start(startTime)
    osc.stop(startTime + duration + 0.02)
  }

  play(type: MacToastSoundType = "default"): void {
    if (!this.enabled) return

    try {
      const ctx = this.ensureContext()
      if (!ctx) return

      const now = ctx.currentTime

      switch (type) {
        case "success":
          this.playTone(ctx, 587.33, now, 0.13, "sine", 0.065)
          this.playTone(ctx, 880.0, now + 0.06, 0.24, "sine", 0.08)
          break
        case "error":
          this.playTone(ctx, 220, now, 0.11, "triangle", 0.09)
          this.playTone(ctx, 164.81, now + 0.075, 0.2, "triangle", 0.1)
          break
        case "warning":
          this.playTone(ctx, 440, now, 0.11, "sine", 0.07)
          this.playTone(ctx, 392, now + 0.085, 0.16, "sine", 0.07)
          break
        case "airdrop":
          this.playTone(ctx, 659.25, now, 0.1, "sine", 0.06)
          this.playTone(ctx, 987.77, now + 0.085, 0.24, "sine", 0.08)
          break
        default:
          this.playTone(ctx, 523.25, now, 0.085, "sine", 0.055)
          this.playTone(ctx, 783.99, now + 0.038, 0.14, "sine", 0.05)
          break
      }
    } catch {
      // Ignore Web Audio autoplay restrictions before first user gesture
    }
  }
}

const soundEngine = new MacToastSoundEngine()

export function playMacToastSound(type: MacToastSoundType = "default"): void {
  soundEngine.play(type)
}

export function setMacToastSoundEnabled(enabled: boolean): void {
  soundEngine.setEnabled(enabled)
}

export function isMacToastSoundEnabled(): boolean {
  return soundEngine.isEnabled()
}
