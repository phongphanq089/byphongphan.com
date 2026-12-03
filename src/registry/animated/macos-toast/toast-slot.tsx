import { cn } from "cn"
import { memo, useEffect, useRef } from "react"

import type {
  MacToastMaterial,
  MacToastPosition,
  MacToastRecord,
  MacToastTheme,
} from "./types"

const DECK_PEEK_STEP_PX = 13
const DECK_SCALE_STEP = 0.06
const MIN_DECK_SCALE = 0.82

export interface MeasuredToastSlotProps {
  toast: MacToastRecord
  index: number
  total: number
  maxVisible: number
  isExpanded: boolean
  position: MacToastPosition
  theme: MacToastTheme
  material: MacToastMaterial
  frontHeight: number
  expandedOffsetY: number
  onHeightChange: (id: string, height: number) => void
}

/**
 * Measures each toast card dynamically with `ResizeObserver` and applies
 * 3D deck stacking transforms, clamping rear card heights to the front card.
 */
export const MeasuredToastSlot = memo(function MeasuredToastSlot({
  toast,
  index,
  total,
  maxVisible,
  isExpanded,
  position,
  theme,
  material,
  frontHeight,
  expandedOffsetY,
  onHeightChange,
}: MeasuredToastSlotProps) {
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = innerRef.current
    if (!el) return

    const measure = () => {
      const nextHeight = el.offsetHeight
      if (nextHeight > 0) {
        onHeightChange(toast.id, nextHeight)
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [toast.id, onHeightChange])

  const isBottom = position.startsWith("bottom")
  const isLeft = position.endsWith("left")
  const isCenter = position.endsWith("center")

  const isHiddenInDeck = !isExpanded && index >= maxVisible
  const scale = isExpanded
    ? 1
    : Math.max(MIN_DECK_SCALE, 1 - index * DECK_SCALE_STEP)

  // Compensate for scale shrinkage from the anchored edge so every rear card peeks
  // by an exact `DECK_PEEK_STEP_PX` regardless of `frontHeight` (both top and bottom).
  const collapsedPeekOffset =
    index === 0 ? 0 : frontHeight * (1 - scale) + index * DECK_PEEK_STEP_PX

  const translateY = isExpanded
    ? isBottom
      ? -expandedOffsetY
      : expandedOffsetY
    : isBottom
      ? -collapsedPeekOffset
      : collapsedPeekOffset

  const opacity = toast.entering || toast.dismissing || isHiddenInDeck ? 0 : 1

  const enterOffsetX = isLeft ? -44 : 44
  const exitOffsetX = isLeft ? "-115%" : "115%"
  const enterOffsetY = isBottom ? 14 : -14

  const transform = toast.entering
    ? `translate3d(${enterOffsetX}px, ${enterOffsetY}px, 0) scale3d(0.93, 0.93, 1)`
    : toast.dismissing
      ? `translate3d(${exitOffsetX}, ${translateY}px, 0) scale3d(0.9, 0.9, 1)`
      : `translate3d(0px, ${translateY}px, ${-index * 12}px) scale3d(${scale}, ${scale}, 1)`

  // Lock rear cards to frontHeight while collapsed so taller rear cards never bleed out.
  // Expanded cards and the front card use natural auto height so ResizeObserver always
  // measures their true content height (e.g. when inline reply or stack trace opens).
  const isClampedRear = !isExpanded && index > 0

  return (
    <div
      style={{
        position: "absolute",
        top: isBottom ? "auto" : 0,
        bottom: isBottom ? 0 : "auto",
        right: 0,
        left: 0,
        zIndex: 100 - index,
        height: isClampedRear && frontHeight > 0 ? `${frontHeight}px` : "auto",
        transform,
        opacity,
        transformOrigin: isBottom ? "bottom center" : "top center",
        transition:
          "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform, opacity",
        pointerEvents: isHiddenInDeck || toast.dismissing ? "none" : "auto",
        overflow: "visible",
      }}
      className={cn(
        "flex motion-reduce:transition-none",
        isBottom ? "items-end" : "items-start",
        isLeft ? "justify-start" : isCenter ? "justify-center" : "justify-end"
      )}
    >
      <div
        ref={innerRef}
        className={cn(
          "flex h-fit w-full",
          isLeft ? "justify-start" : isCenter ? "justify-center" : "justify-end"
        )}
      >
        {toast.render(toast.id, {
          stackIndex: index,
          stackExpanded: isExpanded,
          totalToasts: total,
          frontHeight,
          position,
          theme,
          material,
        })}
      </div>
    </div>
  )
})
