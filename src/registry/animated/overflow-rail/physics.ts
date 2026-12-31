import type {
  OverflowRailFadeSide,
  OverflowRailSnap,
  OverflowRailSpringPreset,
} from "./types"

export const DRAG_THRESHOLD_PX = 5
export const EDGE_TOLERANCE_PX = 2
export const MAX_OVERSCROLL_PX = 48
export const VELOCITY_WINDOW_MS = 90
export const MAX_FLING_VELOCITY = 2800

export interface SpringSpec {
  stiffness: number
  damping: number
  mass: number
}

export const SPRING_PRESET_MAP: Record<OverflowRailSpringPreset, SpringSpec> = {
  crisp: { stiffness: 340, damping: 36, mass: 0.8 },
  silky: { stiffness: 225, damping: 29, mass: 0.85 },
  bouncy: { stiffness: 270, damping: 19, mass: 0.85 },
}

export const SPRING_BUTTON = {
  type: "spring" as const,
  stiffness: 440,
  damping: 32,
  mass: 0.72,
}

export const SPRING_INLINE_COLLAPSE = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.7,
}

export const SPRING_RUBBER = {
  type: "spring" as const,
  stiffness: 380,
  damping: 26,
  mass: 0.7,
}

export const SPRING_WHEEL: SpringSpec = {
  stiffness: 300,
  damping: 34,
  mass: 0.75,
}

/**
 * Asymptotic Apple-style rubber-band curve so overscroll pull feels
 * progressive and tactile instead of hitting a linear wall.
 */
export function rubberBandDamp(
  overshoot: number,
  maxPull: number = MAX_OVERSCROLL_PX
): number {
  const distance = Math.abs(overshoot)
  if (distance <= 0) return 0
  return (distance * maxPull) / (distance + maxPull * 2.2)
}

/**
 * Compute clamped scrollLeft snap targets for all `[data-overflow-rail-item]`
 * descendants inside the viewport.
 */
export function computeSnapPoints(
  viewport: HTMLElement,
  snap: OverflowRailSnap
): number[] {
  const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
  if (maxScroll <= EDGE_TOLERANCE_PX) return [0]

  const items = viewport.querySelectorAll<HTMLElement>(
    "[data-overflow-rail-item]"
  )
  if (items.length === 0) return [0, maxScroll]

  const viewportWidth = viewport.clientWidth
  const viewportLeft = viewport.getBoundingClientRect().left
  const points: number[] = []

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    let itemLeftInScroll: number
    let itemWidth: number

    if (item.offsetParent === viewport) {
      itemLeftInScroll = item.offsetLeft
      itemWidth = item.offsetWidth
    } else {
      const rect = item.getBoundingClientRect()
      itemLeftInScroll = rect.left - viewportLeft + viewport.scrollLeft
      itemWidth = rect.width
    }

    const target =
      snap === "center"
        ? itemLeftInScroll - (viewportWidth - itemWidth) / 2
        : itemLeftInScroll

    points.push(Math.min(maxScroll, Math.max(0, target)))
  }

  return points
}

/**
 * Find the best snap point for `rawX`, advancing past the current position
 * when stepping in a discrete direction (`-1` or `1`).
 */
export function findNearestSnapTarget(
  rawX: number,
  currentX: number,
  points: number[],
  direction: -1 | 0 | 1 = 0
): number {
  if (points.length === 0) return rawX

  let best = points[0]
  let minDiff = Math.abs(points[0] - rawX)

  for (let i = 1; i < points.length; i++) {
    const diff = Math.abs(points[i] - rawX)
    if (diff < minDiff) {
      minDiff = diff
      best = points[i]
    }
  }

  if (direction === 1 && best <= currentX + 2) {
    const nextPoint = points.find((p) => p > currentX + 4)
    if (nextPoint !== undefined) return nextPoint
  } else if (direction === -1 && best >= currentX - 2) {
    for (let i = points.length - 1; i >= 0; i--) {
      if (points[i] < currentX - 4) return points[i]
    }
  }

  return best
}

/**
 * Compute scroll-linked edge fade widths so the mask smoothly ramps in
 * as content scrolls past either edge.
 */
export function computeFadeWidths(
  scrollLeft: number,
  maxScroll: number,
  fadeSize: number,
  side: OverflowRailFadeSide
): { left: number; right: number } {
  if (side === "none" || fadeSize <= 0 || maxScroll <= EDGE_TOLERANCE_PX) {
    return { left: 0, right: 0 }
  }

  const left =
    side === "both" || side === "left"
      ? Math.min(fadeSize, Math.max(0, scrollLeft))
      : 0

  const right =
    side === "both" || side === "right"
      ? Math.min(fadeSize, Math.max(0, maxScroll - scrollLeft))
      : 0

  return { left, right }
}
