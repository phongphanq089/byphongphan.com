import { useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"

import { cn } from "@/shared/lib/utils"

import type { UploadFileStatus } from "./types"
import { clamp } from "./utils"

interface DotMatrixProgressProps {
  progress: number
  status: UploadFileStatus
  className?: string
}

const DOT_SIZE = 2.5
const DOT_GAP = 2

const STATUS_RGB: Record<UploadFileStatus, [number, number, number]> = {
  queued: [245, 158, 11],
  uploading: [139, 92, 246],
  processing: [168, 85, 247],
  reverting: [249, 115, 22],
  done: [16, 185, 129],
  error: [244, 63, 94],
}

/** Deterministic pseudo-random value in [0, 1) for a grid coordinate. */
function hashCell(col: number, row: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

/**
 * LED dot-matrix progress bar that renders a shimmering pixel grid with a
 * glowing progress frontier and sparse ambient sparks ahead of the cursor.
 */
export function DotMatrixProgress({
  progress,
  status,
  className,
}: DotMatrixProgressProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stateRef = useRef({ progress, status })
  const displayProgressRef = useRef(progress)
  const reducedMotion = useReducedMotion() ?? false

  stateRef.current = { progress, status }

  const isDone = status === "done"

  useEffect(() => {
    if (isDone) return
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

    const draw = (timeMs: number) => {
      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height)

        const { progress: targetProgress, status: currentStatus } =
          stateRef.current
        if (reducedMotion || targetProgress === 0) {
          displayProgressRef.current = targetProgress
        } else {
          displayProgressRef.current +=
            (targetProgress - displayProgressRef.current) * 0.25
          if (Math.abs(targetProgress - displayProgressRef.current) < 0.1) {
            displayProgressRef.current = targetProgress
          }
        }

        const pct = clamp(displayProgressRef.current, 0, 100) / 100
        const [r, g, b] = STATUS_RGB[currentStatus]

        const step = DOT_SIZE + DOT_GAP
        const cols = Math.max(1, Math.ceil((width + DOT_GAP) / step))
        const rows = Math.max(1, Math.floor((height - 4 + DOT_GAP) / step))
        const totalGridH = rows * DOT_SIZE + (rows - 1) * DOT_GAP
        const startY = (height - totalGridH) / 2
        const totalGridW = cols * DOT_SIZE + (cols - 1) * DOT_GAP
        const startX = (width - totalGridW) / 2

        const activeCol = pct * cols
        const t = reducedMotion ? 0 : timeMs * 0.003

        for (let col = 0; col < cols; col++) {
          const x = startX + col * step
          const isLit = col <= activeCol && pct > 0

          for (let row = 0; row < rows; row++) {
            const y = startY + row * step
            const seed = hashCell(col, row)

            let alpha = 0.08

            if (currentStatus === "processing") {
              const scanPos = ((Math.sin(t * 0.9) + 1) / 2) * cols
              const dist = Math.abs(col - scanPos)
              const band = Math.max(0, 1 - dist / 8)
              alpha = 0.2 + band * 0.75 + seed * 0.1
            } else if (currentStatus === "queued") {
              const pulse = 0.5 + 0.5 * Math.sin(t * 0.8 + col * 0.2)
              alpha = col < 3 ? 0.25 + pulse * 0.45 : 0.07
            } else if (isLit) {
              const distToEdge = activeCol - col
              const isFrontier = distToEdge >= 0 && distToEdge < 1.8
              const wave =
                0.5 +
                0.5 * Math.sin(col * 0.35 - t * 2.2 + row * 0.7 + seed * 4)

              if (isFrontier && currentStatus === "uploading") {
                alpha = 0.85 + 0.15 * wave
              } else if (currentStatus === "done") {
                alpha = 0.42 + 0.45 * (0.5 + 0.5 * seed)
              } else {
                alpha = 0.28 + wave * 0.62
              }
            } else {
              // Sparse twinkling sparks in the unlit region
              const spark = Math.sin(t * 1.4 + seed * 40)
              if (seed > 0.92 && spark > 0.55) {
                alpha = 0.45 + (spark - 0.55) * 0.9
              } else if (seed > 0.86 && spark > 0.75) {
                alpha = 0.28
              }
            }

            if (
              isLit ||
              currentStatus === "processing" ||
              currentStatus === "queued"
            ) {
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0.06, 1).toFixed(2)})`
            } else {
              ctx.fillStyle =
                alpha > 0.18
                  ? `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 0.85).toFixed(2)})`
                  : `rgba(148, 163, 184, 0.14)`
            }

            ctx.fillRect(x, y, DOT_SIZE, DOT_SIZE)
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw)
      }
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [reducedMotion, isDone])

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamp(progress, 0, 100))}
      className={cn(
        "relative w-full overflow-hidden transition-all duration-300",
        isDone
          ? "h-1.5 rounded-xs bg-emerald-500/45 dark:bg-emerald-500/35"
          : "h-9 rounded-sm border border-border/70 bg-zinc-950/90 dark:border-white/10 dark:bg-zinc-950",
        className
      )}
    >
      {!isDone && <canvas ref={canvasRef} className="block size-full" />}
    </div>
  )
}
