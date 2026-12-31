import { animate, motion } from "motion/react"
import { useEffect, useRef } from "react"

import { cn } from "@/shared/lib/utils"

import { useOverflowRail } from "./context"
import {
  DRAG_THRESHOLD_PX,
  EDGE_TOLERANCE_PX,
  MAX_FLING_VELOCITY,
  MAX_OVERSCROLL_PX,
  rubberBandDamp,
  SPRING_RUBBER,
  VELOCITY_WINDOW_MS,
} from "./physics"
import type {
  OverflowRailContentProps,
  OverflowRailHeaderProps,
  OverflowRailItemProps,
  OverflowRailViewportProps,
} from "./types"

interface PointerSample {
  x: number
  t: number
}

export function OverflowRailHeader({
  className,
  ...props
}: OverflowRailHeaderProps) {
  return (
    <div
      data-overflow-rail-header=""
      className={cn("flex items-center justify-between gap-2", className)}
      {...props}
    />
  )
}

export function OverflowRailContent({
  className,
  ...props
}: OverflowRailContentProps) {
  return (
    <div
      data-overflow-rail-content=""
      className={cn("relative flex w-full items-center", className)}
      {...props}
    />
  )
}

export function OverflowRailViewport({
  fade = "both",
  fadeSize = 32,
  trackClassName,
  trackStyle,
  className,
  style,
  children,
  onScroll,
  onKeyDown,
  onFocus,
  ...props
}: OverflowRailViewportProps) {
  const {
    viewportRef,
    trackRef,
    drag,
    wheelScroll,
    snap,
    rubberBand,
    reducedMotion,
    isDragging,
    setIsDragging,
    isAnimating,
    overscrollX,
    scrollPrev,
    scrollNext,
    scrollTo,
    stopAnimation,
    updateMetrics,
    scheduleMetricsUpdate,
    invalidateSnapCache,
    findSnapTarget,
    onClickGuardTrigger,
    registerFadeConfig,
  } = useOverflowRail()

  const pointerState = useRef<{
    active: boolean
    pointerId: number
    startX: number
    startScrollLeft: number
    hasCaptured: boolean
    startedOnInteractive: boolean
    samples: PointerSample[]
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    hasCaptured: false,
    startedOnInteractive: false,
    samples: [],
  })

  const suppressClickRef = useRef(false)
  const guardNotifiedRef = useRef(false)
  const wheelTargetRef = useRef<number | null>(null)
  const wheelResetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    registerFadeConfig(fade, fadeSize)
    updateMetrics()
  }, [fade, fadeSize, registerFadeConfig, updateMetrics])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const handleResize = () => {
      invalidateSnapCache()
      updateMetrics()
    }

    updateMetrics()

    const ro = new ResizeObserver(handleResize)
    ro.observe(viewport)
    if (trackRef.current) ro.observe(trackRef.current)

    let mo: MutationObserver | null = null
    if (trackRef.current) {
      mo = new MutationObserver(() => {
        invalidateSnapCache()
        scheduleMetricsUpdate()
      })
      mo.observe(trackRef.current, { childList: true })
    }

    window.addEventListener("resize", handleResize)
    return () => {
      ro.disconnect()
      mo?.disconnect()
      window.removeEventListener("resize", handleResize)
    }
  }, [
    invalidateSnapCache,
    scheduleMetricsUpdate,
    trackRef,
    updateMetrics,
    viewportRef,
  ])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport || !wheelScroll) return

    const handleWheel = (e: WheelEvent) => {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth
      if (maxScroll <= EDGE_TOLERANCE_PX) return

      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const atStart = viewport.scrollLeft <= EDGE_TOLERANCE_PX && e.deltaY < 0
        const atEnd =
          viewport.scrollLeft >= maxScroll - EDGE_TOLERANCE_PX && e.deltaY > 0
        if (atStart || atEnd) return

        e.preventDefault()

        const base =
          wheelTargetRef.current !== null
            ? wheelTargetRef.current
            : viewport.scrollLeft
        const nextTarget = Math.min(maxScroll, Math.max(0, base + e.deltaY))
        wheelTargetRef.current = nextTarget

        if (wheelResetTimerRef.current !== null) {
          window.clearTimeout(wheelResetTimerRef.current)
        }
        wheelResetTimerRef.current = window.setTimeout(() => {
          wheelTargetRef.current = null
        }, 160)

        scrollTo(nextTarget)
      }
    }

    viewport.addEventListener("wheel", handleWheel, { passive: false })
    return () => {
      viewport.removeEventListener("wheel", handleWheel)
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current)
      }
    }
  }, [scrollTo, viewportRef, wheelScroll])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stopAnimation()
    wheelTargetRef.current = null
    if (!drag || e.pointerType === "touch" || e.button !== 0) return

    const viewport = viewportRef.current
    if (!viewport) return

    const target = e.target as HTMLElement | null
    if (
      target?.closest(
        'input, textarea, select, [contenteditable="true"], [data-no-drag]'
      )
    ) {
      return
    }

    pointerState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: viewport.scrollLeft,
      hasCaptured: false,
      startedOnInteractive: Boolean(
        target?.closest('button, a, [role="button"]')
      ),
      samples: [{ x: e.clientX, t: performance.now() }],
    }
    suppressClickRef.current = false
    guardNotifiedRef.current = false
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerState.current
    const viewport = viewportRef.current
    if (!state.active || !viewport) return

    const dx = e.clientX - state.startX

    if (!state.hasCaptured) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX) return
      state.hasCaptured = true
      suppressClickRef.current = true
      setIsDragging(true)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // Ignore if browser rejects pointer capture
      }
    }

    const now = performance.now()
    state.samples.push({ x: e.clientX, t: now })
    while (
      state.samples.length > 2 &&
      now - state.samples[0].t > VELOCITY_WINDOW_MS
    ) {
      state.samples.shift()
    }

    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
    const desiredScroll = state.startScrollLeft - dx

    if (desiredScroll < 0) {
      viewport.scrollLeft = 0
      if (rubberBand && !reducedMotion) {
        overscrollX.set(rubberBandDamp(-desiredScroll, MAX_OVERSCROLL_PX))
      }
    } else if (desiredScroll > maxScroll) {
      viewport.scrollLeft = maxScroll
      if (rubberBand && !reducedMotion) {
        overscrollX.set(
          -rubberBandDamp(desiredScroll - maxScroll, MAX_OVERSCROLL_PX)
        )
      }
    } else {
      viewport.scrollLeft = desiredScroll
      if (overscrollX.get() !== 0) overscrollX.set(0)
    }

    updateMetrics()
  }

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerState.current
    const viewport = viewportRef.current
    if (!state.active) return

    const wasDragged = state.hasCaptured
    const startedOnInteractive = state.startedOnInteractive
    state.active = false
    state.hasCaptured = false

    if (wasDragged) {
      setIsDragging(false)
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {
        // Ignore if pointer capture already released
      }

      if (startedOnInteractive && !guardNotifiedRef.current) {
        guardNotifiedRef.current = true
        onClickGuardTrigger?.()
      }

      if (overscrollX.get() !== 0) {
        animate(
          overscrollX,
          0,
          reducedMotion ? { duration: 0.01 } : SPRING_RUBBER
        )
      }

      if (viewport) {
        const samples = state.samples
        let pointerVelocityX = 0
        if (samples.length >= 2) {
          const first = samples[0]
          const last = samples[samples.length - 1]
          const dt = Math.max(8, last.t - first.t) / 1000
          pointerVelocityX = (last.x - first.x) / dt
        }

        const scrollVelocity = -pointerVelocityX
        const clampedVelocity = Math.max(
          -MAX_FLING_VELOCITY,
          Math.min(MAX_FLING_VELOCITY, scrollVelocity)
        )
        const projected = viewport.scrollLeft + clampedVelocity * 0.2
        const target = findSnapTarget(projected, 0)

        if (
          Math.abs(clampedVelocity) > 75 ||
          Math.abs(target - viewport.scrollLeft) > 1
        ) {
          scrollTo(target, { velocity: clampedVelocity })
        }
      }

      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 60)
    }
  }

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault()
      e.stopPropagation()
      if (!guardNotifiedRef.current) {
        guardNotifiedRef.current = true
        onClickGuardTrigger?.()
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return

    const viewport = viewportRef.current
    if (e.key === "ArrowRight") {
      e.preventDefault()
      scrollNext()
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      scrollPrev()
    } else if (e.key === "Home") {
      e.preventDefault()
      scrollTo(0)
    } else if (e.key === "End" && viewport) {
      e.preventDefault()
      scrollTo(Math.max(0, viewport.scrollWidth - viewport.clientWidth))
    }
  }

  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    onFocus?.(e)
    const viewport = viewportRef.current
    const target = e.target as HTMLElement | null
    if (!viewport || !target || target === viewport) return

    const vpRect = viewport.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    const pad = 16

    if (targetRect.left < vpRect.left + pad) {
      const next = viewport.scrollLeft - (vpRect.left + pad - targetRect.left)
      scrollTo(next)
    } else if (targetRect.right > vpRect.right - pad) {
      const next =
        viewport.scrollLeft + (targetRect.right - (vpRect.right - pad))
      scrollTo(next)
    }
  }

  const maskGradient =
    fade !== "none"
      ? "linear-gradient(to right, transparent 0, #000 var(--rail-fade-l, 0px), #000 calc(100% - var(--rail-fade-r, 0px)), transparent 100%)"
      : undefined

  const useNativeSnap = snap !== "none" && !isDragging && !isAnimating

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      data-overflow-rail-viewport=""
      onScroll={(e) => {
        scheduleMetricsUpdate()
        onScroll?.(e)
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClickCapture={handleClickCapture}
      onDragStart={(e) => {
        if (drag) e.preventDefault()
      }}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        maskImage: maskGradient,
        WebkitMaskImage: maskGradient,
        ...style,
      }}
      className={cn(
        "relative w-full min-w-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-md outline-none [-webkit-overflow-scrolling:touch]",
        "[&::-webkit-scrollbar]:hidden",
        "focus-visible:ring-2 focus-visible:ring-ring/50",
        useNativeSnap ? "snap-x snap-proximity" : "snap-none",
        drag &&
          (isDragging
            ? "cursor-grabbing select-none"
            : "cursor-grab select-none"),
        className
      )}
      {...props}
    >
      <motion.div
        ref={trackRef}
        style={{ x: overscrollX, ...trackStyle }}
        className={cn(
          "flex w-max min-w-full items-center gap-2.5",
          (drag || rubberBand) && "will-change-transform",
          trackClassName
        )}
      >
        {children}
      </motion.div>
    </div>
  )
}

export function OverflowRailItem({
  className,
  children,
  ...props
}: OverflowRailItemProps) {
  const { snap } = useOverflowRail()

  return (
    <div
      data-overflow-rail-item=""
      className={cn(
        "shrink-0",
        snap === "start" && "snap-start",
        snap === "center" && "snap-center",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
