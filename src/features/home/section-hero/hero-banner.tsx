/* eslint-disable react-hooks/refs */
import { Pause, Play, RotateCcw } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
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
  type PPCantileverDerived,
} from "./pp-cantilever-geometry"

const HOLD_DURATION_MS = 2200
const MORPH_DURATION_MS = 1050

type HandleId =
  | "frame-w"
  | "curve-rx"
  | "stem1-slit"
  | "slit-seam"
  | "bowl1-h"
  | "counter1"
  | "p2-stem-bowl"
  | "counter2"

interface ControlHandle {
  id: HandleId
  label: string
  x: number
  y: number
  cursor: string
  readout: string
}

function getHandles(
  c: PPCantileverConfig,
  d: PPCantileverDerived
): ControlHandle[] {
  return [
    {
      id: "frame-w",
      label: "Width",
      x: c.frameW,
      y: d.p1BottomY / 2,
      cursor: "ew-resize",
      readout: `${Math.round(c.frameW)}px`,
    },
    {
      id: "curve-rx",
      label: "Curve",
      x: c.frameW - d.rx1,
      y: 0,
      cursor: "ew-resize",
      readout: `r${Math.round(c.curveRx)}`,
    },
    {
      id: "stem1-slit",
      label: "Stem & Slit",
      x: d.slitLeftX,
      y: d.slitTopY,
      cursor: "move",
      readout: `${Math.round(c.stem1W)} · ${Math.round(c.slitRise)}`,
    },
    {
      id: "slit-seam",
      label: "Gap & Seam",
      x: d.slitRightX,
      y: d.p2TopY,
      cursor: "move",
      readout: `${Math.round(c.slitW)} · ${Math.round(c.seamH)}`,
    },
    {
      id: "bowl1-h",
      label: "Upper Bowl",
      x: c.frameW - d.rx1,
      y: d.p1BottomY,
      cursor: "ns-resize",
      readout: `${Math.round(c.bowl1H)}px`,
    },
    {
      id: "counter1",
      label: "Upper Counter",
      x: d.counter1RightX,
      y: c.topBar1 + c.counter1H / 2,
      cursor: "move",
      readout: `${Math.round(c.wall1)} · ${Math.round(c.counter1H)}`,
    },
    {
      id: "p2-stem-bowl",
      label: "Lower P",
      x: d.p2StemRightX,
      y: d.p2BottomY,
      cursor: "move",
      readout: `${Math.round(c.stem2W)} · ${Math.round(c.bowl2H)}`,
    },
    {
      id: "counter2",
      label: "Lower Counter",
      x: d.counter2RightX,
      y: d.counter2TopY + c.counter2H / 2,
      cursor: "ns-resize",
      readout: `${Math.round(c.counter2H)}px`,
    },
  ]
}

function applyHandleDelta(
  start: PPCantileverConfig,
  id: HandleId,
  dx: number,
  dy: number
): PPCantileverConfig {
  switch (id) {
    case "frame-w":
      return { ...start, frameW: start.frameW + dx * 2 }
    case "curve-rx":
      return { ...start, curveRx: start.curveRx - dx }
    case "stem1-slit":
      return {
        ...start,
        stem1W: start.stem1W + dx,
        slitRise: start.slitRise - dy,
      }
    case "slit-seam":
      return {
        ...start,
        slitW: start.slitW + dx,
        seamH: start.seamH + dy,
      }
    case "bowl1-h":
      return { ...start, bowl1H: start.bowl1H + dy }
    case "counter1":
      return {
        ...start,
        wall1: start.wall1 - dx,
        counter1H: start.counter1H + dy * 2,
      }
    case "p2-stem-bowl":
      return {
        ...start,
        stem2W: start.stem2W + dx,
        bowl2H: start.bowl2H + dy,
      }
    case "counter2":
      return { ...start, counter2H: start.counter2H + dy * 2 }
  }
}

export function HeroBanner() {
  const [config, setConfig] = useState<PPCantileverConfig>(DEFAULT_PP_CONFIG)
  const [autoPlay, setAutoPlay] = useState(true)
  const [activeHandleId, setActiveHandleId] = useState<HandleId | null>(null)
  const [hoveredHandleId, setHoveredHandleId] = useState<HandleId | null>(null)

  const svgRef = useRef<SVGSVGElement>(null)
  const configRef = useRef<PPCantileverConfig>(DEFAULT_PP_CONFIG)

  const animStateRef = useRef({
    phase: "hold" as "hold" | "morph",
    elapsed: 0,
    fromIdx: 0,
    toIdx: 1,
    fromConfig: PP_VARIANTS[0] ?? DEFAULT_PP_CONFIG,
    lastTime: 0,
  })

  useEffect(() => {
    if (!autoPlay || PP_VARIANTS.length < 2) return

    const st = animStateRef.current
    st.fromConfig = configRef.current
    st.phase = "morph"
    st.elapsed = 0
    st.toIdx = (st.fromIdx + 1) % PP_VARIANTS.length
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
          st.fromConfig = configRef.current
        }
      } else {
        const t = clampValue(st.elapsed / MORPH_DURATION_MS, 0, 1)
        const ease = easeInOutQuint(t)
        const toCfg = PP_VARIANTS[st.toIdx] ?? DEFAULT_PP_CONFIG

        const next = interpolatePPConfig(st.fromConfig, toCfg, ease)
        configRef.current = next
        setConfig(next)

        if (t >= 1) {
          st.fromIdx = st.toIdx
          st.toIdx = (st.fromIdx + 1) % PP_VARIANTS.length
          st.fromConfig = toCfg
          st.phase = "hold"
          st.elapsed = 0
          configRef.current = toCfg
          setConfig(toCfg)
        }
      }

      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [autoPlay])

  const { clamped, derived } = useMemo(() => {
    const res = clampPPConfig(config)
    configRef.current = res.clamped
    return res
  }, [config])

  const compoundPath = useMemo(
    () => buildPPCompoundPath(clamped, derived),
    [clamped, derived]
  )

  const handles = useMemo(
    () => (autoPlay ? [] : getHandles(clamped, derived)),
    [autoPlay, clamped, derived]
  )

  const activeHandle = useMemo(() => {
    const targetId = activeHandleId ?? hoveredHandleId
    if (!targetId) return null
    return handles.find((h) => h.id === targetId) ?? null
  }, [activeHandleId, hoveredHandleId, handles])

  const handlePointerDown = useCallback(
    (id: HandleId) => (e: React.PointerEvent<SVGGElement>) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()

      const svgEl = svgRef.current
      if (!svgEl) return

      e.currentTarget.setPointerCapture(e.pointerId)
      const rect = svgEl.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const scaleX = PP_VIEW_W / rect.width
      const scaleY = PP_VIEW_H / rect.height
      const startClientX = e.clientX
      const startClientY = e.clientY
      const startConfig = configRef.current

      setActiveHandleId(id)

      const onPointerMove = (moveEvent: PointerEvent) => {
        const dx = (moveEvent.clientX - startClientX) * scaleX
        const dy = (moveEvent.clientY - startClientY) * scaleY
        const next = clampPPConfig(
          applyHandleDelta(startConfig, id, dx, dy)
        ).clamped
        configRef.current = next
        setConfig(next)
      }

      const onPointerUp = () => {
        setActiveHandleId(null)
        window.removeEventListener("pointermove", onPointerMove)
        window.removeEventListener("pointerup", onPointerUp)
        window.removeEventListener("pointercancel", onPointerUp)
      }

      window.addEventListener("pointermove", onPointerMove)
      window.addEventListener("pointerup", onPointerUp)
      window.addEventListener("pointercancel", onPointerUp)
    },
    []
  )

  const handleKeyDown = useCallback(
    (id: HandleId) => (e: React.KeyboardEvent<SVGGElement>) => {
      const step = e.shiftKey ? 16 : 6
      let dx = 0
      let dy = 0

      if (e.key === "ArrowLeft") dx = -step
      else if (e.key === "ArrowRight") dx = step
      else if (e.key === "ArrowUp") dy = -step
      else if (e.key === "ArrowDown") dy = step
      else return

      e.preventDefault()
      const next = clampPPConfig(
        applyHandleDelta(configRef.current, id, dx, dy)
      ).clamped
      configRef.current = next
      setConfig(next)
    },
    []
  )

  const handleResetShape = useCallback(() => {
    configRef.current = DEFAULT_PP_CONFIG
    setConfig(DEFAULT_PP_CONFIG)
  }, [])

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
          ref={svgRef}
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

            {!autoPlay && (
              <g className="text-foreground">
                {/* Editorial blueprint bounding box & construction guides */}
                <g
                  className="pointer-events-none"
                  stroke="currentColor"
                  strokeWidth={1.1}
                  strokeDasharray="4 4"
                  opacity={0.28}
                  fill="none"
                >
                  <rect
                    x={0}
                    y={0}
                    width={clamped.frameW}
                    height={clamped.frameH}
                  />
                  <line
                    x1={0}
                    y1={derived.p1BottomY}
                    x2={clamped.frameW}
                    y2={derived.p1BottomY}
                  />
                  <line
                    x1={derived.slitLeftX}
                    y1={0}
                    x2={derived.slitLeftX}
                    y2={clamped.frameH}
                  />
                  <line
                    x1={derived.slitRightX}
                    y1={0}
                    x2={derived.slitRightX}
                    y2={clamped.frameH}
                  />
                </g>

                {/* Draggable geometric control dots */}
                {handles.map((handle) => {
                  const isActive = activeHandleId === handle.id
                  const isHovered = hoveredHandleId === handle.id
                  const haloRadius = isActive ? 12 : isHovered ? 10 : 0
                  const dotRadius = isActive ? 7 : isHovered ? 6.5 : 5.5

                  return (
                    <g
                      key={handle.id}
                      transform={`translate(${handle.x}, ${handle.y})`}
                      role="slider"
                      tabIndex={0}
                      aria-label={`${handle.label} (${handle.readout})`}
                      aria-valuetext={handle.readout}
                      style={{ cursor: handle.cursor }}
                      className="touch-none outline-none"
                      onPointerDown={handlePointerDown(handle.id)}
                      onPointerEnter={() => setHoveredHandleId(handle.id)}
                      onPointerLeave={() =>
                        setHoveredHandleId((prev) =>
                          prev === handle.id ? null : prev
                        )
                      }
                      onKeyDown={handleKeyDown(handle.id)}
                    >
                      <circle r={18} fill="transparent" />
                      {haloRadius > 0 && (
                        <circle
                          r={haloRadius}
                          fill="currentColor"
                          opacity={0.16}
                        />
                      )}
                      <circle
                        r={dotRadius}
                        fill={isActive ? "currentColor" : "var(--background)"}
                        stroke="currentColor"
                        strokeWidth={2.5}
                      />
                      {!isActive && <circle r={2} fill="currentColor" />}
                    </g>
                  )
                })}
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* Bottom-left live sculpting readout when paused */}
      {!autoPlay && (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 rounded-full border border-border bg-background/85 px-2.5 py-1 font-mono text-[11px] text-foreground/85 shadow-xs backdrop-blur-sm sm:bottom-3 sm:left-3">
          {activeHandle
            ? `${activeHandle.label} · ${activeHandle.readout}`
            : "Drag dots to sculpt"}
        </div>
      )}

      {/* Bottom-right Controls: Reset (when paused) + Auto-Play Pause / Resume */}
      <div className="absolute right-2.5 bottom-2.5 z-20 flex items-center gap-1.5 sm:right-3 sm:bottom-3">
        {!autoPlay && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={handleResetShape}
                aria-label="Reset shape"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground shadow-xs backdrop-blur-sm transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="left" sideOffset={8} className="text-[11px]">
              Reset shape
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => setAutoPlay((prev) => !prev)}
              aria-label={autoPlay ? "Pause animation" : "Play animation"}
              aria-pressed={!autoPlay}
              className={cn(
                "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground shadow-xs backdrop-blur-sm transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                !autoPlay && "text-foreground"
              )}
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
      </div>
    </section>
  )
}
