import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"

import { COMPONENTS_DATA } from "@/features/component-ui"
import { cn } from "@/shared/lib/utils"

import { SHOWCASE_ITEMS } from "../showcase-data"
import type { ShowcaseBentoGridProps, ShowcaseComponentItem } from "../types"
import { LazyShowcaseCard } from "./lazy-showcase-card"

interface CarouselColumn {
  id: string
  widthClass: string
  offsetClass: string
  cards: {
    item: ShowcaseComponentItem
    heightClass: string
  }[]
}

const TALL_SLUGS = new Set([
  "spotlight-card",
  "border-glow",
  "card",
  "line-nav",
  "corner-button",
])

function buildColumns(items: ShowcaseComponentItem[]): CarouselColumn[] {
  const columns: CarouselColumn[] = []
  let idx = 0
  let colIdx = 0

  while (idx < items.length) {
    const current = items[idx]
    const next = items[idx + 1]

    // Tall components get their own single-card column so they never clip or bloat a 2-card stack
    if (TALL_SLUGS.has(current.slug)) {
      columns.push({
        id: `col-${colIdx}`,
        widthClass: "w-[300px] sm:w-[340px]",
        offsetClass: colIdx % 2 === 0 ? "pt-2" : "pt-5",
        cards: [{ item: current, heightClass: "min-h-[340px]" }],
      })
      idx += 1
      colIdx += 1
      continue
    }

    // Compact components stack 2 per column (unless the second one is tall)
    if (next && !TALL_SLUGS.has(next.slug)) {
      columns.push({
        id: `col-${colIdx}`,
        widthClass: "w-[300px] sm:w-[340px]",
        offsetClass: colIdx % 2 === 0 ? "pt-0" : "pt-3",
        cards: [
          { item: current, heightClass: "min-h-[205px]" },
          { item: next, heightClass: "min-h-[205px]" },
        ],
      })
      idx += 2
      colIdx += 1
      continue
    }

    columns.push({
      id: `col-${colIdx}`,
      widthClass: "w-[300px] sm:w-[340px]",
      offsetClass: "pt-4",
      cards: [{ item: current, heightClass: "min-h-[320px]" }],
    })
    idx += 1
    colIdx += 1
  }

  return columns
}

const SHOWCASE_STATS = [
  { value: `${COMPONENTS_DATA.length}+`, label: "components" },
  { value: "100%", label: "free to use" },
  { value: "1", label: "command to install" },
  { value: "100%", label: "TypeScript" },
] as const

const AUTO_SCROLL_PX_PER_SEC = 38
const DRAG_THRESHOLD_PX = 6

/**
 * Infinite staggered column carousel for the UI Components Showcase:
 * - Auto-scrolls smoothly in a seamless loop and pauses on hover/focus
 * - Supports grab-to-drag & flick momentum (mouse/touch) + trackpad horizontal wheel
 */
export function ShowcaseBentoGrid({
  items = SHOWCASE_ITEMS,
  className,
}: ShowcaseBentoGridProps) {
  const columns = useMemo(() => buildColumns(items), [items])
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const stateRef = useRef({
    offset: 0,
    velocity: 0,
    isDragging: false,
    isHovered: false,
    isInView: true,
    reducedMotion: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    hasDragged: false,
  })

  useEffect(() => {
    const s = stateRef.current
    s.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let rafId = 0
    let last = performance.now()

    const tick = (now: number) => {
      if (!s.isInView) {
        rafId = 0
        return
      }

      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      const track = trackRef.current
      if (track) {
        const halfWidth = track.scrollWidth / 2

        if (!s.isDragging) {
          if (Math.abs(s.velocity) > 8) {
            s.offset += s.velocity * dt
            s.velocity *= Math.exp(-5 * dt)
          } else {
            s.velocity = 0
            if (!s.isHovered && !s.reducedMotion) {
              s.offset -= AUTO_SCROLL_PX_PER_SEC * dt
            }
          }
        }

        if (halfWidth > 0) {
          while (s.offset <= -halfWidth) s.offset += halfWidth
          while (s.offset > 0) s.offset -= halfWidth
        }

        track.style.transform = `translate3d(${s.offset.toFixed(2)}px, 0, 0)`
      }

      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (rafId !== 0) return
      last = performance.now()
      rafId = requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (rafId === 0) return
      cancelAnimationFrame(rafId)
      rafId = 0
    }

    const viewport = viewportRef.current
    let observer: IntersectionObserver | null = null

    if (viewport && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          s.isInView = Boolean(entry?.isIntersecting)
          if (s.isInView) {
            startLoop()
          } else {
            stopLoop()
          }
        },
        { rootMargin: "120px 0px" }
      )
      observer.observe(viewport)
    } else {
      startLoop()
    }

    return () => {
      observer?.disconnect()
      stopLoop()
    }
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const s = stateRef.current
    s.pointerId = e.pointerId
    s.startX = e.clientX
    s.lastX = e.clientX
    s.lastTime = performance.now()
    s.hasDragged = false
    s.velocity = 0

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== s.pointerId) return
      const now = performance.now()
      const dx = ev.clientX - s.lastX
      const totalDx = Math.abs(ev.clientX - s.startX)

      if (!s.hasDragged && totalDx > DRAG_THRESHOLD_PX) {
        s.hasDragged = true
        s.isDragging = true
        setIsDragging(true)
      }

      if (s.hasDragged) {
        s.offset += dx
        const dt = Math.max(0.008, (now - s.lastTime) / 1000)
        s.velocity = dx / dt
      }

      s.lastX = ev.clientX
      s.lastTime = now
    }

    const onPointerUp = (ev: PointerEvent) => {
      if (ev.pointerId !== s.pointerId) return
      s.isDragging = false
      s.pointerId = -1
      setIsDragging(false)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)

      // Clear hasDragged after the click event phase finishes
      if (s.hasDragged) {
        window.setTimeout(() => {
          s.hasDragged = false
        }, 0)
      }
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
  }

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (stateRef.current.hasDragged) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      stateRef.current.offset -= e.deltaX
    }
  }

  return (
    <div className={cn("relative w-full", className)}>
      {/* Carousel Viewport with edge & bottom fades */}
      <div
        ref={viewportRef}
        onMouseEnter={() => {
          stateRef.current.isHovered = true
        }}
        onMouseLeave={() => {
          stateRef.current.isHovered = false
        }}
        onFocusCapture={() => {
          stateRef.current.isHovered = true
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            stateRef.current.isHovered = false
          }
        }}
        onPointerDown={handlePointerDown}
        onClickCapture={handleClickCapture}
        onWheel={handleWheel}
        className={cn(
          "relative w-full touch-pan-y overflow-hidden py-2 select-none",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {/* Left & Right edge fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 w-12 bg-gradient-to-r from-background to-transparent sm:w-24 md:w-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-12 bg-gradient-to-l from-background to-transparent sm:w-24 md:w-32"
        />

        {/* Infinite Track (duplicated columns for seamless loop) */}
        <div
          ref={trackRef}
          className="flex w-max items-start gap-4 px-2 will-change-transform"
        >
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 items-start gap-4"
            >
              {columns.map((col) => (
                <div
                  key={`${dupIndex}-${col.id}`}
                  className={cn(
                    "flex shrink-0 flex-col gap-4",
                    col.widthClass,
                    col.offsetClass
                  )}
                >
                  {col.cards.map(({ item, heightClass }) => (
                    <LazyShowcaseCard
                      key={`${dupIndex}-${item.slug}`}
                      item={item}
                      disableGridPlacement
                      className={cn("shrink-0", heightClass)}
                    />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 4-Stat Summary Row */}
      <div className="mx-auto mt-2 grid max-w-4xl grid-cols-2 px-4 sm:grid-cols-4">
        {SHOWCASE_STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center justify-center px-4 py-4 text-center"
          >
            <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
              {stat.value}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ShowcaseBentoGrid
