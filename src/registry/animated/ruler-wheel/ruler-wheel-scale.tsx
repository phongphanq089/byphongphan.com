import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"
import * as React from "react"
import { useEffect, useId, useMemo, useRef } from "react"

import { useRulerWheel } from "./context"
import { getArcShift, prefersReducedMotion, shortestDistance } from "./physics"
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
      const arcShift =
        curveMode === "curved" && !reduced
          ? getArcShift(r, stepDeg, vis, curveMode)
          : 0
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
          const arcDeltaX = arcShift + arcCurveX
          translateX = isRight ? -arcDeltaX : arcDeltaX
          rotateDeg = isRight ? -angleDeg : angleDeg
        } else {
          translateY = distItems * spacing
        }

        const centerProximity = Math.exp(-(distItems * distItems) / 0.16)
        const edgeFade = Math.max(
          0,
          Math.cos((Math.min(absDist / vis, 1) * Math.PI) / 2)
        )

        const wrappedTick = ((virtualTickIdx % subs) + subs) % subs
        const isMajorTick = wrappedTick === 0
        const isHalfTick = subs % 2 === 0 && wrappedTick === subs / 2

        const baseScaleX = isMajorTick ? 0.92 : isHalfTick ? 0.62 : 0.42
        const scaleX = Math.min(1.18, baseScaleX + centerProximity * 0.28)
        const scaleY = isMajorTick ? 1.45 : isHalfTick ? 1.0 : 0.85
        const centerDuck = 1 - Math.exp(-(distItems * distItems) / 0.012) * 0.45
        const baseAlpha = isMajorTick ? 0.72 : isHalfTick ? 0.44 : 0.28
        const alpha = Math.min(1, baseAlpha * edgeFade * centerDuck)

        tickEl.style.transform = `translate3d(${translateX.toFixed(
          2
        )}px, ${translateY.toFixed(2)}px, 0) translateY(-50%) rotate(${rotateDeg.toFixed(
          2
        )}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`
        tickEl.style.opacity = alpha.toFixed(3)
      }
    }

    registerScaleUpdater(updateScale)
    return () => registerScaleUpdater(null)
  }, [poolSize, registerScaleUpdater])

  const isRight = rulerSide === "right"
  const gradientId = useId()
  const poolIndices = useMemo(
    () => Array.from({ length: poolSize }, (_, i) => i),
    [poolSize]
  )

  // Compute SSR-safe initial tick transforms once so ticks fan out along the arc
  // before client JS hydrates, without React overwriting DOM mutations during scroll.
  const initialTickStylesRef = useRef<Array<React.CSSProperties> | null>(null)
  if (!initialTickStylesRef.current) {
    const halfSpan = Math.floor(poolSize / 2)
    const arcShift =
      curve === "curved"
        ? getArcShift(radius, arcStepDeg, visibleRange, curve)
        : 0

    initialTickStylesRef.current = poolIndices.map((p) => {
      const virtualTickIdx = -halfSpan + p
      const distItems = virtualTickIdx / subTicksPerItem
      const absDist = Math.abs(distItems)

      if (absDist > visibleRange + 0.8) {
        return { visibility: "hidden", opacity: 0 }
      }

      if (!infinite && distItems < -0.25) {
        return { visibility: "hidden", opacity: 0 }
      }

      let translateY = 0
      let translateX = 0
      let rotateDeg = 0

      if (curve === "curved") {
        const angleDeg = distItems * arcStepDeg
        const angleRad = (angleDeg * Math.PI) / 180
        translateY = radius * Math.sin(angleRad)
        const arcCurveX = radius * (Math.cos(angleRad) - 1)
        const arcDeltaX = arcShift + arcCurveX
        translateX = isRight ? -arcDeltaX : arcDeltaX
        rotateDeg = isRight ? -angleDeg : angleDeg
      } else {
        translateY = distItems * itemSpacing
      }

      const centerProximity = Math.exp(-(distItems * distItems) / 0.16)
      const edgeFade = Math.max(
        0,
        Math.cos((Math.min(absDist / visibleRange, 1) * Math.PI) / 2)
      )
      const wrappedTick =
        ((virtualTickIdx % subTicksPerItem) + subTicksPerItem) % subTicksPerItem
      const isMajorTick = wrappedTick === 0
      const isHalfTick =
        subTicksPerItem % 2 === 0 && wrappedTick === subTicksPerItem / 2

      const baseScaleX = isMajorTick ? 0.92 : isHalfTick ? 0.62 : 0.42
      const scaleX = Math.min(1.18, baseScaleX + centerProximity * 0.28)
      const scaleY = isMajorTick ? 1.45 : isHalfTick ? 1.0 : 0.85
      const centerDuck = 1 - Math.exp(-(distItems * distItems) / 0.012) * 0.45
      const baseAlpha = isMajorTick ? 0.72 : isHalfTick ? 0.44 : 0.28
      const alpha = Math.min(1, baseAlpha * edgeFade * centerDuck)

      return {
        visibility: "visible",
        transform: `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(
          2
        )}px, 0) translateY(-50%) rotate(${rotateDeg.toFixed(
          2
        )}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
        opacity: Number(alpha.toFixed(3)),
      }
    })
  }

  const spinePath = useMemo(() => {
    if (!showSpine || curve !== "curved") return null
    const arcShift = getArcShift(radius, arcStepDeg, visibleRange, curve)
    const maxAngleDeg = Math.min((visibleRange + 0.6) * arcStepDeg, 56)
    const maxAngleRad = (maxAngleDeg * Math.PI) / 180
    const segments = 36
    const parts: string[] = []

    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * 2 - 1
      const a = t * maxAngleRad
      const y = radius * Math.sin(a)
      const x = isRight
        ? -(arcShift + radius * (Math.cos(a) - 1))
        : arcShift + radius * (Math.cos(a) - 1)
      parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`)
    }

    return parts.join(" ")
  }, [showSpine, curve, radius, arcStepDeg, visibleRange, isRight])

  const spineHighlightPath = useMemo(() => {
    if (!showSpine || curve !== "curved") return null
    const arcShift = getArcShift(radius, arcStepDeg, visibleRange, curve)
    const spanRad = (Math.min(arcStepDeg * 1.4, 18) * Math.PI) / 180
    const segments = 16
    const parts: string[] = []

    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * 2 - 1
      const a = t * spanRad
      const y = radius * Math.sin(a)
      const x = isRight
        ? -(arcShift + radius * (Math.cos(a) - 1))
        : arcShift + radius * (Math.cos(a) - 1)
      parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`)
    }

    return parts.join(" ")
  }, [showSpine, curve, radius, arcStepDeg, visibleRange, isRight])

  return (
    <div
      aria-hidden="true"
      data-slot="ruler-wheel-scale"
      className={cn(
        "pointer-events-none absolute inset-y-0 w-14",
        isRight ? "right-2" : "left-2",
        className
      )}
      {...props}
    >
      {showSpine ? (
        curve === "curved" && spinePath ? (
          <svg
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 overflow-visible text-foreground",
              isRight ? "right-0" : "left-0"
            )}
            fill="none"
            height={1}
            width={1}
          >
            <defs>
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id={gradientId}
                x1="0"
                x2="0"
                y1={-radius * 0.85}
                y2={radius * 0.85}
              >
                <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                <stop
                  offset="28%"
                  stopColor="currentColor"
                  stopOpacity="0.22"
                />
                <stop
                  offset="50%"
                  stopColor="currentColor"
                  stopOpacity="0.48"
                />
                <stop
                  offset="72%"
                  stopColor="currentColor"
                  stopOpacity="0.22"
                />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={spinePath}
              stroke={`url(#${gradientId})`}
              strokeLinecap="round"
              strokeWidth={1.25}
            />
            {spineHighlightPath ? (
              <path
                d={spineHighlightPath}
                stroke="currentColor"
                strokeLinecap="round"
                strokeOpacity={0.55}
                strokeWidth={2}
              />
            ) : null}
          </svg>
        ) : (
          <div
            className={cn(
              "absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-border to-transparent",
              isRight ? "right-0" : "left-0"
            )}
          />
        )
      ) : null}

      {poolIndices.map((poolIdx) => (
        <div
          key={poolIdx}
          ref={(el) => {
            tickElsRef.current[poolIdx] = el
          }}
          style={initialTickStylesRef.current?.[poolIdx]}
          className={cn(
            "absolute top-1/2 h-[1.5px] w-5 rounded-full bg-foreground will-change-transform",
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
  style,
  ...props
}: RulerWheelFocusIndicatorProps): React.ReactElement {
  const { rulerSide, curve, radius, arcStepDeg, visibleRange } = useRulerWheel()
  const isRight = rulerSide === "right"
  const arcShift = getArcShift(radius, arcStepDeg, visibleRange, curve)
  const translateX = isRight ? -arcShift : arcShift
  const indicatorStyle: React.CSSProperties = {
    transform: `translate3d(${translateX.toFixed(2)}px, -50%, 0)`,
    ...style,
  }

  if (variant === "chevron") {
    return (
      <div
        aria-hidden="true"
        data-slot="ruler-wheel-focus-indicator"
        data-variant="chevron"
        className={cn(
          "pointer-events-none absolute top-1/2 flex items-center text-foreground",
          isRight ? "right-3" : "left-3",
          className
        )}
        style={indicatorStyle}
        {...props}
      >
        {isRight ? (
          <ChevronLeft className="size-4" strokeWidth={2.25} />
        ) : (
          <ChevronRight className="size-4" strokeWidth={2.25} />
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
          "pointer-events-none absolute top-1/2 flex items-center text-foreground",
          isRight ? "right-3" : "left-3",
          className
        )}
        style={indicatorStyle}
        {...props}
      >
        <span className="h-5 w-[2.5px] rounded-full bg-current" />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      data-slot="ruler-wheel-focus-indicator"
      data-variant="needle"
      className={cn(
        "pointer-events-none absolute top-1/2 flex items-center gap-1.5 text-foreground",
        isRight ? "right-2 flex-row-reverse" : "left-2 flex-row",
        className
      )}
      style={indicatorStyle}
      {...props}
    >
      <span className="size-1.5 shrink-0 rounded-[1px] bg-current" />
      <span className="h-[1.5px] w-6 bg-current opacity-95" />
    </div>
  )
}
