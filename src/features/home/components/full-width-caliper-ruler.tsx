import React, { memo, useCallback, useEffect, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"

/** Pitch between ticks in pixels */
const PITCH = 10

/** Default SSR coverage width matching the editorial main column */
const DEFAULT_RULER_WIDTH = 820

/**
 * LineNav-inspired proximity wave geometry table
 * Δ is the distance in ticks from the cursor
 */
const WAVE: { height: number; className: string; glowClass: string }[] = [
  {
    height: 30,
    className: "bg-primary",
    glowClass: "shadow-xs",
  },
  {
    height: 24,
    className: "bg-primary/75",
    glowClass: "shadow-none",
  },
  {
    height: 19,
    className: "bg-primary/50",
    glowClass: "shadow-none",
  },
  {
    height: 14,
    className: "bg-primary/30",
    glowClass: "shadow-none",
  },
  {
    height: 10,
    className: "bg-primary/20",
    glowClass: "shadow-none",
  },
]

const WAVE_RADIUS = WAVE.length - 1

/**
 * Pure CSS repeating graduation ticks (zero DOM nodes for resting ticks,
 * 100% full-width from SSR frame 0 at any viewport resolution).
 */
const RULER_TICKS_STYLE: React.CSSProperties = {
  backgroundImage: [
    "repeating-linear-gradient(to right, color-mix(in oklch, var(--foreground) 35%, transparent) 0 1px, transparent 1px 100px)",
    "repeating-linear-gradient(to right, color-mix(in oklch, var(--foreground) 22%, transparent) 0 1px, transparent 1px 50px)",
    "repeating-linear-gradient(to right, color-mix(in oklch, var(--foreground) 12%, transparent) 0 1px, transparent 1px 10px)",
  ].join(", "),
  backgroundSize: "100px 14px, 50px 9px, 10px 5px",
  backgroundPosition: "0 100%, 0 100%, 0 100%",
  backgroundRepeat: "repeat-x, repeat-x, repeat-x",
}

function buildLabels(width: number): number[] {
  const maxLabel = Math.max(0, Math.ceil(width / 100) * 100)
  const labels: number[] = []
  for (let x = 0; x <= maxLabel; x += 100) {
    labels.push(x)
  }
  return labels
}

export const FullWidthCaliperRuler = memo(function FullWidthCaliperRuler() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverX, setHoverX] = useState<number | null>(null)
  const [rulerWidth, setRulerWidth] = useState(DEFAULT_RULER_WIDTH)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateWidth = () => {
      const next = Math.ceil(el.getBoundingClientRect().width)
      if (next > 0) {
        setRulerWidth((prev) => (prev === next ? prev : next))
      }
    }

    updateWidth()

    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const hoverTickIndex = hoverX !== null ? Math.round(hoverX / PITCH) : null
  const labels = buildLabels(rulerWidth)
  const maxTickIndex = Math.floor(rulerWidth / PITCH)

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left))
    setHoverX(x)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setHoverX(null)
  }, [])

  const waveTicks: { index: number; pixelX: number; delta: number }[] = []
  if (hoverTickIndex !== null) {
    const start = Math.max(0, hoverTickIndex - WAVE_RADIUS)
    const end = Math.min(maxTickIndex, hoverTickIndex + WAVE_RADIUS)
    for (let i = start; i <= end; i++) {
      waveTicks.push({
        index: i,
        pixelX: i * PITCH,
        delta: Math.abs(i - hoverTickIndex),
      })
    }
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative z-20 w-full overflow-hidden border-b border-border bg-transparent pt-7 pb-2 select-none"
      aria-label="Full-Width Caliper Ruler"
    >
      {/* Dynamic Hover Vertical Crosshair line slicing all the way through the ruler */}
      {hoverX !== null && (
        <div
          style={{ left: `${hoverX}px` }}
          className="pointer-events-none absolute inset-y-0 z-20 w-px bg-primary/50"
        />
      )}

      {/* Floating Proximity Cursor Tooltip (Safely inside container top padding, never cut off) */}
      {hoverX !== null && (
        <div
          style={{ left: `${hoverX}px` }}
          className="pointer-events-none absolute top-1 z-40 -translate-x-1/2 rounded border border-primary/50 bg-background/95 px-1.5 py-0.5 font-mono text-[9px] font-semibold whitespace-nowrap text-primary shadow-xs backdrop-blur-md"
        >
          {Math.round(hoverX)} px
        </div>
      )}

      {/* Viewport-scoped number labels every 100px */}
      <div className="relative h-4 w-full">
        {labels.map((x) => {
          const isNearby = hoverX !== null && Math.abs(x - hoverX) < 35
          return (
            <span
              key={x}
              style={{
                left: `${x}px`,
                transform: x === 0 ? "translateX(0)" : "translateX(-50%)",
              }}
              className={cn(
                "absolute top-0 font-mono text-[9px] tracking-wider whitespace-nowrap text-muted-foreground/60 tabular-nums transition-colors duration-150 select-none",
                x === 0 && "pl-2",
                isNearby && "font-semibold text-primary"
              )}
            >
              {x}
            </span>
          )
        })}
      </div>

      {/* Ruler Graduation Ticks Row (CSS repeating gradients + up to 9 wave ticks on hover) */}
      <div
        className="relative mt-1 flex h-8 w-full items-end"
        style={RULER_TICKS_STYLE}
      >
        {/* Continuous bottom baseline hairline */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-border/60" />

        {/* Dynamic proximity wave ticks (rendered only while hovering) */}
        {waveTicks.map((tick) => {
          const geo = WAVE[tick.delta]
          return (
            <span
              key={tick.pixelX}
              style={{
                left: `${tick.pixelX}px`,
                height: `${geo.height}px`,
              }}
              className={cn(
                "absolute bottom-0 w-px transition-[height,background-color,box-shadow] duration-150 ease-out",
                geo.className,
                geo.glowClass
              )}
            />
          )
        })}
      </div>
    </div>
  )
})
