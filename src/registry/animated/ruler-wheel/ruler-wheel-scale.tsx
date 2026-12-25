import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"
import * as React from "react"
import { useEffect, useMemo, useRef } from "react"

import { useRulerWheel } from "./context"
import { prefersReducedMotion, shortestDistance } from "./physics"
import type {
  RulerWheelFocusIndicatorProps,
  RulerWheelScaleProps,
} from "./types"

export function RulerWheelScale({
  className,
  showSpine = false,
  ...props
}: RulerWheelScaleProps): React.ReactElement {
  const {
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    itemSpacing,
    visibleRange,
    subTicksPerItem,
    infinite,
    itemCount,
    registerScaleUpdater,
  } = useRulerWheel()

  const poolSize = useMemo(
    () => Math.ceil((visibleRange + 1) * 2 * subTicksPerItem) + 2,
    [visibleRange, subTicksPerItem]
  )

  const tickElsRef = useRef<Array<HTMLDivElement | null>>([])
  const configRef = useRef({
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    itemSpacing,
    visibleRange,
    subTicksPerItem,
    infinite,
    itemCount,
  })

  configRef.current = {
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    itemSpacing,
    visibleRange,
    subTicksPerItem,
    infinite,
    itemCount,
  }

  useEffect(() => {
    const updateScale = (currentRot: number) => {
      const {
        rulerSide: side,
        curve: curveMode,
        radius: r,
        arcStepDeg: stepDeg,
        itemSpacing: spacing,
        visibleRange: vis,
        subTicksPerItem: subs,
        infinite: isInf,
        itemCount: count,
      } = configRef.current

      if (count <= 0) return

      const isRight = side === "right"
      const reduced = prefersReducedMotion()
      const centerVirtualTick = Math.round(currentRot * subs)
      const halfSpan = Math.floor(poolSize / 2)

      for (let p = 0; p < poolSize; p++) {
        const tickEl = tickElsRef.current[p]
        if (!tickEl) continue

        const virtualTickIdx = centerVirtualTick - halfSpan + p
        const tickItemPos = virtualTickIdx / subs

        if (!isInf && (tickItemPos < -0.25 || tickItemPos > count - 0.75)) {
          if (tickEl.style.visibility !== "hidden") {
            tickEl.style.visibility = "hidden"
          }
          continue
        }

        const distItems = isInf
          ? tickItemPos - currentRot
          : shortestDistance(tickItemPos - currentRot, count, false)
        const absDist = Math.abs(distItems)

        if (absDist > vis + 0.8) {
          if (tickEl.style.visibility !== "hidden") {
            tickEl.style.visibility = "hidden"
          }
          continue
        }

        if (tickEl.style.visibility !== "visible") {
          tickEl.style.visibility = "visible"
        }

        let translateY = 0
        let translateX = 0
        let rotateDeg = 0

        if (curveMode === "curved" && !reduced) {
          const angleDeg = distItems * stepDeg
          const angleRad = (angleDeg * Math.PI) / 180
          translateY = r * Math.sin(angleRad)
          const arcCurveX = r * (Math.cos(angleRad) - 1)
          translateX = isRight ? -arcCurveX : arcCurveX
          rotateDeg = isRight ? -angleDeg : angleDeg
        } else {
          translateY = distItems * spacing
        }

        const centerProximity = Math.exp(-(distItems * distItems) / 0.14)
        const edgeFade = Math.max(
          0,
          Math.cos((Math.min(absDist / vis, 1) * Math.PI) / 2)
        )

        const wrappedTick = ((virtualTickIdx % subs) + subs) % subs
        const isMajorTick = wrappedTick === 0

        const baseScaleX = isMajorTick ? 0.72 : 0.42
        const scaleX = Math.min(1, baseScaleX + centerProximity * 0.25)
        const centerDuck = 1 - Math.exp(-(distItems * distItems) / 0.015) * 0.55
        const baseAlpha = isMajorTick ? 0.34 : 0.18
        const alpha = Math.min(1, baseAlpha * edgeFade * centerDuck)

        tickEl.style.transform = `translate3d(${translateX.toFixed(
          2
        )}px, ${translateY.toFixed(2)}px, 0) translateY(-50%) rotate(${rotateDeg.toFixed(
          2
        )}deg) scaleX(${scaleX.toFixed(3)})`
        tickEl.style.opacity = alpha.toFixed(3)
      }
    }

    registerScaleUpdater(updateScale)
    return () => registerScaleUpdater(null)
  }, [poolSize, registerScaleUpdater])

  const isRight = rulerSide === "right"
  const poolIndices = useMemo(
    () => Array.from({ length: poolSize }, (_, i) => i),
    [poolSize]
  )

  return (
    <div
      aria-hidden="true"
      data-slot="ruler-wheel-scale"
      className={cn(
        "pointer-events-none absolute inset-y-0 w-10",
        isRight ? "right-2" : "left-2",
        className
      )}
      {...props}
    >
      {showSpine ? (
        <div
          className={cn(
            "absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-border to-transparent",
            isRight ? "right-0" : "left-0"
          )}
        />
      ) : null}

      {poolIndices.map((poolIdx) => (
        <div
          key={poolIdx}
          ref={(el) => {
            tickElsRef.current[poolIdx] = el
          }}
          className={cn(
            "absolute top-1/2 h-px w-3.5 rounded-full bg-foreground will-change-transform",
            isRight ? "right-0 origin-right" : "left-0 origin-left"
          )}
        />
      ))}
    </div>
  )
}

export function RulerWheelFocusIndicator({
  className,
  variant = "needle",
  ...props
}: RulerWheelFocusIndicatorProps): React.ReactElement {
  const { rulerSide } = useRulerWheel()
  const isRight = rulerSide === "right"

  if (variant === "chevron") {
    return (
      <div
        aria-hidden="true"
        data-slot="ruler-wheel-focus-indicator"
        data-variant="chevron"
        className={cn(
          "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center text-muted-foreground",
          isRight ? "right-3" : "left-3",
          className
        )}
        {...props}
      >
        {isRight ? (
          <ChevronLeft className="size-3.5" strokeWidth={2} />
        ) : (
          <ChevronRight className="size-3.5" strokeWidth={2} />
        )}
      </div>
    )
  }

  if (variant === "bracket") {
    return (
      <div
        aria-hidden="true"
        data-slot="ruler-wheel-focus-indicator"
        data-variant="bracket"
        className={cn(
          "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center text-foreground",
          isRight ? "right-3" : "left-3",
          className
        )}
        {...props}
      >
        <span className="h-3.5 w-[2px] rounded-full bg-current" />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      data-slot="ruler-wheel-focus-indicator"
      data-variant="needle"
      className={cn(
        "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-foreground",
        isRight ? "right-2 flex-row-reverse" : "left-2 flex-row",
        className
      )}
      {...props}
    >
      <span className="size-1 shrink-0 rounded-[1px] bg-current" />
      <span className="h-px w-4 bg-current opacity-85" />
    </div>
  )
}
