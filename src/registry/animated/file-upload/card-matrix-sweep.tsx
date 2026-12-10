import { useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"

import { cn } from "@/shared/lib/utils"

interface CardMatrixSweepProps {
  /** Duration of the holographic dot-matrix sweep in ms. @default 1600 */
  durationMs?: number
  onComplete?: () => void
  className?: string
}

const DOT_RADIUS = 0.85
const DOT_STEP = 4.5

function hashCell(col: number, row: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function sampleIridescentColor(u: number): [number, number, number] {
  const t = ((u % 1) + 1) % 1
  if (t < 0.25) {
    const k = t / 0.25
    return [
      Math.round(251 + (236 - 251) * k),
      Math.round(191 + (72 - 191) * k),
      Math.round(36 + (153 - 36) * k),
    ]
  }
  if (t < 0.5) {
    const k = (t - 0.25) / 0.25
    return [
      Math.round(236 + (139 - 236) * k),
      Math.round(72 + (92 - 72) * k),
      Math.round(153 + (246 - 153) * k),
    ]
  }
  if (t < 0.75) {
    const k = (t - 0.5) / 0.25
    return [
      Math.round(139 + (56 - 139) * k),
      Math.round(92 + (189 - 92) * k),
      Math.round(246 + (248 - 246) * k),
    ]
  }
  const k = (t - 0.75) / 0.25
  return [
    Math.round(56 + (251 - 56) * k),
    Math.round(189 + (191 - 189) * k),
    Math.round(248 + (36 - 248) * k),
  ]
}

/**
 * Refined holographic micro-dot foil sweep that rises from the bottom edge,
 * highlights the card perimeter with iridescent micro-dots, and fades out cleanly.
 */
export function CardMatrixSweep({
  durationMs = 1600,
  onComplete,
  className,
}: CardMatrixSweepProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const onCompleteRef = useRef(onComplete)
  const reducedMotion = useReducedMotion() ?? false

  onCompleteRef.current = onComplete

  useEffect(() => {
    if (reducedMotion) {
      onCompleteRef.current?.()
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const startTime = performance.now()

    const draw = (now: number) => {
      const elapsed = now - startTime
      const t = Math.min(1, elapsed / durationMs)

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height)

        // Phase 1 (0..0.58): wave rises smoothly from bottom (1.1) to top (-0.1)
        // Phase 2 (0.58..0.76): perimeter foil shimmer holds briefly
        // Phase 3 (0.76..1.0): dissolves cleanly
        const riseProgress = Math.min(1, t / 0.58)
        const easedRise = 1 - Math.pow(1 - riseProgress, 2.4)
        const frontY = 1.08 - easedRise * 1.18

        const globalFade =
          t < 0.1 ? t / 0.1 : t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1

        // Subtle ambient foil sheen rising from the bottom
        ctx.save()
        ctx.globalCompositeOperation = "lighter"
        const sheenGrad = ctx.createLinearGradient(0, height, width, 0)
        sheenGrad.addColorStop(
          0,
          `rgba(236, 72, 153, ${(0.07 * globalFade).toFixed(3)})`
        )
        sheenGrad.addColorStop(
          0.5,
          `rgba(139, 92, 246, ${(0.06 * globalFade).toFixed(3)})`
        )
        sheenGrad.addColorStop(
          1,
          `rgba(56, 189, 248, ${(0.07 * globalFade).toFixed(3)})`
        )
        const clipTop = Math.max(0, frontY * height)
        ctx.fillStyle = sheenGrad
        ctx.fillRect(0, clipTop, width, height - clipTop)

        const cols = Math.max(1, Math.floor(width / DOT_STEP))
        const rows = Math.max(1, Math.floor(height / DOT_STEP))
        const offsetX = (width - (cols - 1) * DOT_STEP) / 2
        const offsetY = (height - (rows - 1) * DOT_STEP) / 2

        for (let col = 0; col < cols; col++) {
          const nx = col / Math.max(1, cols - 1)
          const x = offsetX + col * DOT_STEP

          for (let row = 0; row < rows; row++) {
            const ny = row / Math.max(1, rows - 1)
            const y = offsetY + row * DOT_STEP

            if (ny < frontY) continue

            // Radial / perimeter weighting: strong at edges, whisper-soft in center
            const dx = Math.abs(nx - 0.5) * 2
            const dy = Math.abs(ny - 0.5) * 2
            const radial = Math.min(1, Math.hypot(dx * 0.8, dy * 0.95))
            const perimeterMask = Math.pow(radial, 1.9)

            // Rising crest highlight band
            const distFromFront = ny - frontY
            const crestGlow =
              distFromFront < 0.22
                ? Math.pow(1 - distFromFront / 0.22, 1.8) * 0.65
                : 0

            const seed = hashCell(col, row)
            const sparkle = 0.55 + 0.45 * Math.sin(t * 7 + seed * 14)

            const alpha =
              Math.min(0.9, (perimeterMask * 0.72 + crestGlow) * sparkle) *
              globalFade

            if (alpha < 0.04) continue

            const [r, g, b] = sampleIridescentColor(
              nx * 0.65 + (1 - ny) * 0.45 + t * 0.35
            )

            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`
            ctx.beginPath()
            ctx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        ctx.restore()
      }

      if (t < 1) {
        rafId = requestAnimationFrame(draw)
      } else {
        onCompleteRef.current?.()
      }
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [durationMs, reducedMotion])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 size-full",
        className
      )}
    />
  )
}
