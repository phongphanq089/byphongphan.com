import { Pause, Play } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

import {
  buildPPCompoundPath,
  clampPPConfig,
  clampValue,
  DEFAULT_PP_CONFIG,
  easeInOutQuint,
  interpolatePPConfig,
  PP_VARIANTS,
  PP_VIEW_H,
  PP_VIEW_W,
  type PPCantileverConfig,
} from "./pp-cantilever-geometry"

const HOLD_DURATION_MS = 2200
const MORPH_DURATION_MS = 1050

export function HeroBanner() {
  const [config, setConfig] = useState<PPCantileverConfig>(DEFAULT_PP_CONFIG)
  const [autoPlay, setAutoPlay] = useState(true)

  const animStateRef = useRef({
    phase: "hold" as "hold" | "morph",
    elapsed: 0,
    fromIdx: 0,
    toIdx: 1,
    lastTime: 0,
  })

  useEffect(() => {
    if (!autoPlay || PP_VARIANTS.length < 2) return

    const st = animStateRef.current
    st.lastTime = performance.now()

    let rafId = 0

    const loop = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - st.lastTime))
      st.lastTime = now
      st.elapsed += dt

      if (st.phase === "hold") {
        if (st.elapsed >= HOLD_DURATION_MS) {
          st.phase = "morph"
          st.elapsed = 0
          st.toIdx = (st.fromIdx + 1) % PP_VARIANTS.length
        }
      } else {
        const t = clampValue(st.elapsed / MORPH_DURATION_MS, 0, 1)
        const ease = easeInOutQuint(t)
        const fromCfg = PP_VARIANTS[st.fromIdx] ?? DEFAULT_PP_CONFIG
        const toCfg = PP_VARIANTS[st.toIdx] ?? DEFAULT_PP_CONFIG

        setConfig(interpolatePPConfig(fromCfg, toCfg, ease))

        if (t >= 1) {
          st.fromIdx = st.toIdx
          st.toIdx = (st.fromIdx + 1) % PP_VARIANTS.length
          st.phase = "hold"
          st.elapsed = 0
          setConfig(toCfg)
        }
      }

      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [autoPlay])

  const { clamped, derived } = useMemo(() => clampPPConfig(config), [config])
  const compoundPath = useMemo(
    () => buildPPCompoundPath(clamped, derived),
    [clamped, derived]
  )

  return (
    <section
      aria-label="Hero Banner"
      className="relative flex min-h-[240px] w-full items-center overflow-hidden border-b border-border bg-background sm:min-h-[280px] md:min-h-0"
    >
      {/* Seamless micro-grid covering full banner height on all viewports */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <pattern
            id="hero-grid-12"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 12 0 L 0 0 0 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
              className="text-border/45"
            />
          </pattern>
          <pattern
            id="hero-grid-60"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <rect width="60" height="60" fill="url(#hero-grid-12)" />
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.85"
              className="text-border/80"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-grid-60)" />
      </svg>

      <div className="relative z-10 w-full">
        <svg
          viewBox={`0 0 ${PP_VIEW_W} ${PP_VIEW_H}`}
          role="img"
          aria-label="PP Cantilever animated monogram"
          className="block h-auto w-full select-none"
        >
          <g transform={`translate(${derived.originX}, ${derived.originY})`}>
            <path
              d={compoundPath}
              fill="currentColor"
              fillRule="evenodd"
              className="text-foreground"
            />
          </g>
        </svg>
      </div>

      {/* Single Auto-Play Pause / Resume Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-label={autoPlay ? "Pause animation" : "Play animation"}
            aria-pressed={!autoPlay}
            className="absolute right-2.5 bottom-2.5 z-20 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground shadow-xs backdrop-blur-sm transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:right-3 sm:bottom-3"
          >
            {autoPlay ? (
              <Pause className="size-3.5" />
            ) : (
              <Play className="size-3.5 translate-x-[0.5px]" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="left" sideOffset={8} className="text-[11px]">
          {autoPlay ? "Pause" : "Play"}
        </TooltipContent>
      </Tooltip>
    </section>
  )
}
