import { animate, useMotionValue, useReducedMotion } from "motion/react"
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react"

import { cn } from "@/shared/lib/utils"

import { OverflowRailContext } from "./context"
import {
  computeFadeWidths,
  computeSnapPoints,
  EDGE_TOLERANCE_PX,
  findNearestSnapTarget,
  MAX_OVERSCROLL_PX,
  rubberBandDamp,
  SPRING_PRESET_MAP,
  SPRING_RUBBER,
} from "./physics"
import type {
  OverflowRailFadeSide,
  OverflowRailMetrics,
  OverflowRailProps,
  OverflowRailScrollOptions,
} from "./types"

export function OverflowRail({
  ref,
  children,
  className,
  drag = true,
  wheelScroll = false,
  snap = "none",
  rubberBand = true,
  step = 0.78,
  springPreset = "silky",
  onProgressChange,
  onClickGuardTrigger,
  ...props
}: OverflowRailProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const animRef = useRef<ReturnType<typeof animate> | null>(null)
  const rafMetricsRef = useRef<number | null>(null)
  const snapPointsCacheRef = useRef<number[] | null>(null)
  const fadeConfigRef = useRef<{ side: OverflowRailFadeSide; size: number }>({
    side: "both",
    size: 32,
  })
  const isAnimatingRef = useRef(false)

  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [pageState, setPageState] = useState({ current: 1, total: 1 })

  const reducedMotion = Boolean(useReducedMotion())
  const scrollProgress = useMotionValue(0)
  const overscrollX = useMotionValue(0)

  const activeSpring =
    SPRING_PRESET_MAP[springPreset] ?? SPRING_PRESET_MAP.silky

  const invalidateSnapCache = useCallback(() => {
    snapPointsCacheRef.current = null
  }, [])

  const registerFadeConfig = useCallback(
    (side: OverflowRailFadeSide, size: number) => {
      fadeConfigRef.current = { side, size }
    },
    []
  )

  const stopAnimation = useCallback(() => {
    if (animRef.current) {
      animRef.current.stop()
      animRef.current = null
    }
    if (isAnimatingRef.current) {
      isAnimatingRef.current = false
      setIsAnimating(false)
    }
  }, [])

  const getSnapPoints = useCallback((): number[] => {
    const viewport = viewportRef.current
    if (!viewport) return []
    if (snapPointsCacheRef.current) return snapPointsCacheRef.current
    const points = computeSnapPoints(viewport, snap)
    snapPointsCacheRef.current = points
    return points
  }, [snap])

  useEffect(() => {
    invalidateSnapCache()
  }, [invalidateSnapCache, snap])

  const syncFadeMask = useCallback(
    (el: HTMLElement, current: number, maxScroll: number) => {
      const { side, size } = fadeConfigRef.current
      const { left, right } = computeFadeWidths(current, maxScroll, size, side)
      el.style.setProperty("--rail-fade-l", `${left.toFixed(1)}px`)
      el.style.setProperty("--rail-fade-r", `${right.toFixed(1)}px`)
    },
    []
  )

  const updateMetrics = useCallback(() => {
    const el = viewportRef.current
    if (!el) return

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const current = el.scrollLeft

    syncFadeMask(el, current, maxScroll)

    const nextCanPrev = current > EDGE_TOLERANCE_PX
    const nextCanNext = current < maxScroll - EDGE_TOLERANCE_PX

    setCanScrollPrev((prev) => (prev === nextCanPrev ? prev : nextCanPrev))
    setCanScrollNext((prev) => (prev === nextCanNext ? prev : nextCanNext))

    const progress =
      maxScroll > 0 ? Math.min(1, Math.max(0, current / maxScroll)) : 0
    scrollProgress.set(progress)
    onProgressChange?.(progress)

    const stepPx =
      step > 0 && step <= 1
        ? Math.max(1, el.clientWidth * step)
        : Math.max(1, step)
    const total =
      maxScroll <= EDGE_TOLERANCE_PX ? 1 : Math.ceil(maxScroll / stepPx) + 1
    const currentPage =
      total <= 1
        ? 1
        : Math.min(total, Math.max(1, Math.round(progress * (total - 1)) + 1))

    setPageState((prev) =>
      prev.current === currentPage && prev.total === total
        ? prev
        : { current: currentPage, total }
    )
  }, [onProgressChange, scrollProgress, step, syncFadeMask])

  const scheduleMetricsUpdate = useCallback(() => {
    if (rafMetricsRef.current !== null) return
    rafMetricsRef.current = window.requestAnimationFrame(() => {
      rafMetricsRef.current = null
      updateMetrics()
    })
  }, [updateMetrics])

  const findSnapTarget = useCallback(
    (rawX: number, direction: -1 | 0 | 1 = 0): number => {
      const viewport = viewportRef.current
      if (!viewport) return rawX
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
      const clamped = Math.min(maxScroll, Math.max(0, rawX))

      if (snap === "none") return clamped
      const points = getSnapPoints()
      return findNearestSnapTarget(
        clamped,
        viewport.scrollLeft,
        points,
        direction
      )
    },
    [getSnapPoints, snap]
  )

  const scrollTo = useCallback(
    (targetX: number, options: OverflowRailScrollOptions = {}) => {
      const el = viewportRef.current
      if (!el) return

      stopAnimation()
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
      const clamped = Math.min(maxScroll, Math.max(0, targetX))

      if (options.immediate || reducedMotion) {
        el.scrollLeft = clamped
        overscrollX.set(0)
        updateMetrics()
        return
      }

      const start = el.scrollLeft
      if (
        Math.abs(clamped - start) < 0.5 &&
        Math.abs(options.velocity ?? 0) < 40
      ) {
        el.scrollLeft = clamped
        overscrollX.set(0)
        updateMetrics()
        return
      }

      isAnimatingRef.current = true
      setIsAnimating(true)

      animRef.current = animate(start, clamped, {
        type: "spring",
        stiffness: activeSpring.stiffness,
        damping: activeSpring.damping,
        mass: activeSpring.mass,
        velocity: options.velocity ?? 0,
        restDelta: 0.4,
        onUpdate: (latest) => {
          if (latest < 0) {
            el.scrollLeft = 0
            if (rubberBand) {
              overscrollX.set(rubberBandDamp(-latest, MAX_OVERSCROLL_PX))
            }
          } else if (latest > maxScroll) {
            el.scrollLeft = maxScroll
            if (rubberBand) {
              overscrollX.set(
                -rubberBandDamp(latest - maxScroll, MAX_OVERSCROLL_PX)
              )
            }
          } else {
            el.scrollLeft = latest
            if (overscrollX.get() !== 0) overscrollX.set(0)
          }
          updateMetrics()
        },
        onComplete: () => {
          animRef.current = null
          isAnimatingRef.current = false
          setIsAnimating(false)
          if (overscrollX.get() !== 0) {
            animate(overscrollX, 0, SPRING_RUBBER)
          }
          updateMetrics()
        },
      })
    },
    [
      activeSpring.damping,
      activeSpring.mass,
      activeSpring.stiffness,
      overscrollX,
      reducedMotion,
      rubberBand,
      stopAnimation,
      updateMetrics,
    ]
  )

  const scrollByDirection = useCallback(
    (direction: -1 | 1) => {
      const el = viewportRef.current
      if (!el) return
      const stepPx = step > 0 && step <= 1 ? el.clientWidth * step : step
      const rawTarget = el.scrollLeft + direction * stepPx
      const target = findSnapTarget(rawTarget, direction)
      scrollTo(target)
    },
    [findSnapTarget, scrollTo, step]
  )

  const scrollPrev = useCallback(
    () => scrollByDirection(-1),
    [scrollByDirection]
  )
  const scrollNext = useCallback(
    () => scrollByDirection(1),
    [scrollByDirection]
  )

  const scrollToItem = useCallback(
    (index: number, options?: OverflowRailScrollOptions) => {
      const viewport = viewportRef.current
      if (!viewport) return
      const items = viewport.querySelectorAll<HTMLElement>(
        "[data-overflow-rail-item]"
      )
      const targetItem = items[index]
      if (!targetItem) return

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
      const viewportRect = viewport.getBoundingClientRect()
      const rect = targetItem.getBoundingClientRect()
      const itemLeftInScroll =
        rect.left - viewportRect.left + viewport.scrollLeft

      const target =
        snap === "center"
          ? itemLeftInScroll - (viewport.clientWidth - rect.width) / 2
          : itemLeftInScroll

      scrollTo(Math.min(maxScroll, Math.max(0, target)), options)
    },
    [scrollTo, snap]
  )

  const getMetrics = useCallback((): OverflowRailMetrics => {
    const el = viewportRef.current
    const scrollLeft = el?.scrollLeft ?? 0
    const maxScroll = el ? Math.max(0, el.scrollWidth - el.clientWidth) : 0
    return {
      scrollLeft,
      maxScroll,
      progress: scrollProgress.get(),
      canScrollPrev,
      canScrollNext,
      currentPage: pageState.current,
      totalPages: pageState.total,
    }
  }, [
    canScrollNext,
    canScrollPrev,
    pageState.current,
    pageState.total,
    scrollProgress,
  ])

  useImperativeHandle(
    ref,
    () => ({
      scrollPrev,
      scrollNext,
      scrollTo,
      scrollToItem,
      getMetrics,
    }),
    [getMetrics, scrollNext, scrollPrev, scrollTo, scrollToItem]
  )

  useEffect(() => {
    return () => {
      stopAnimation()
      if (rafMetricsRef.current !== null) {
        window.cancelAnimationFrame(rafMetricsRef.current)
        rafMetricsRef.current = null
      }
    }
  }, [stopAnimation])

  const value = useMemo(
    () => ({
      viewportRef,
      trackRef,
      canScrollPrev,
      canScrollNext,
      isDragging,
      setIsDragging,
      isAnimating,
      currentPage: pageState.current,
      totalPages: pageState.total,
      scrollProgress,
      overscrollX,
      drag,
      wheelScroll,
      snap,
      rubberBand,
      reducedMotion,
      scrollPrev,
      scrollNext,
      scrollTo,
      scrollToItem,
      stopAnimation,
      updateMetrics,
      scheduleMetricsUpdate,
      invalidateSnapCache,
      findSnapTarget,
      onClickGuardTrigger,
      registerFadeConfig,
    }),
    [
      canScrollPrev,
      canScrollNext,
      isDragging,
      isAnimating,
      pageState.current,
      pageState.total,
      scrollProgress,
      overscrollX,
      drag,
      wheelScroll,
      snap,
      rubberBand,
      reducedMotion,
      scrollPrev,
      scrollNext,
      scrollTo,
      scrollToItem,
      stopAnimation,
      updateMetrics,
      scheduleMetricsUpdate,
      invalidateSnapCache,
      findSnapTarget,
      onClickGuardTrigger,
      registerFadeConfig,
    ]
  )

  return (
    <OverflowRailContext.Provider value={value}>
      <div
        role="region"
        aria-roledescription="horizontal scroll rail"
        data-overflow-rail=""
        data-dragging={isDragging ? "true" : undefined}
        data-animating={isAnimating ? "true" : undefined}
        className={cn("group/rail relative w-full", className)}
        {...props}
      >
        {children}
      </div>
    </OverflowRailContext.Provider>
  )
}

export { OverflowRail as OverflowRailRoot }
