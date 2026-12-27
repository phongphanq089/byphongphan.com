export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

export function getArcShift(
  radius: number,
  arcStepDeg: number,
  visibleRange: number,
  curve: "curved" | "flat"
): number {
  if (curve !== "curved") return 0
  const maxAngleDeg = Math.min(visibleRange * arcStepDeg, 52)
  const maxAngleRad = (maxAngleDeg * Math.PI) / 180
  const sagitta = radius * (1 - Math.cos(maxAngleRad))
  return Math.min(sagitta, 56)
}

export interface ItemTransformResult {
  visible: boolean
  transform: string
  opacity: number
}

export function computeItemTransform(params: {
  dist: number
  rulerSide: "left" | "right"
  curve: "curved" | "flat"
  radius: number
  arcStepDeg: number
  activeOffset: number
  itemSpacing: number
  visibleRange: number
  reducedMotion?: boolean
}): ItemTransformResult {
  const {
    dist,
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    activeOffset,
    itemSpacing,
    visibleRange,
    reducedMotion = false,
  } = params

  const absDist = Math.abs(dist)
  if (absDist > visibleRange + 0.7) {
    return { visible: false, transform: "", opacity: 0 }
  }

  const isRight = rulerSide === "right"
  const focusFactor = Math.exp(-(dist * dist) / 0.18)
  const popOut = reducedMotion ? 0 : activeOffset * focusFactor
  const arcShift =
    curve === "curved" && !reducedMotion
      ? getArcShift(radius, arcStepDeg, visibleRange, curve)
      : 0

  let translateY = 0
  let translateX = 0
  let rotateDeg = 0
  let scale = 1

  if (curve === "curved" && !reducedMotion) {
    const angleDeg = dist * arcStepDeg
    const angleRad = (angleDeg * Math.PI) / 180
    translateY = radius * Math.sin(angleRad)
    const arcCurveX = radius * (Math.cos(angleRad) - 1)
    const arcDeltaX = arcShift + arcCurveX
    translateX = isRight ? -arcDeltaX - popOut : arcDeltaX + popOut
    rotateDeg = isRight ? -angleDeg : angleDeg
    scale = 0.88 + focusFactor * 0.14
  } else {
    translateY = dist * itemSpacing
    translateX = isRight ? -popOut : popOut
    scale = reducedMotion ? 1 : 0.94 + focusFactor * 0.08
  }

  const normalizedDist = Math.min(absDist / visibleRange, 1)
  const edgeOpacity = Math.cos((normalizedDist * Math.PI) / 2)
  const isSelected = absDist < 0.42
  const opacity = Math.max(
    0.18,
    edgeOpacity * (isSelected ? 1 : 0.56 + focusFactor * 0.44)
  )

  return {
    visible: true,
    transform: `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(
      2
    )}px, 0) translateY(-50%) rotate(${rotateDeg.toFixed(2)}deg) scale(${scale.toFixed(
      3
    )})`,
    opacity: Number(opacity.toFixed(3)),
  }
}

export function applyRubberBand(
  value: number,
  min: number,
  max: number,
  resistance = 0.35
): number {
  if (value < min) return min + (value - min) * resistance
  if (value > max) return max + (value - max) * resistance
  return value
}

export function shortestDistance(
  diff: number,
  count: number,
  infinite = true
): number {
  if (!infinite || count <= 0) return diff
  let wrapped = ((diff % count) + count) % count
  if (wrapped > count / 2) wrapped -= count
  return wrapped
}

export function wrapIndex(
  index: number,
  count: number,
  infinite = true
): number {
  if (count <= 0) return 0
  if (!infinite) {
    return Math.max(0, Math.min(count - 1, index))
  }
  return ((index % count) + count) % count
}

export function projectLandingIndex(
  pos: number,
  velocityPerSec: number,
  count: number,
  infinite: boolean,
  projectionSec = 0.22
): number {
  if (count <= 0) return 0
  const projected = pos + velocityPerSec * projectionSec
  const rounded = Math.round(projected)
  return infinite ? rounded : Math.max(0, Math.min(count - 1, rounded))
}

export function stepCriticallyDampedSpring(
  pos: number,
  velocity: number,
  target: number,
  dtSec: number,
  stiffness = 210
): { pos: number; velocity: number; settled: boolean } {
  const clampedDt = Math.min(Math.max(dtSec, 0.001), 0.032)
  const damping = 2 * Math.sqrt(stiffness)
  const displacement = pos - target
  const acceleration = -stiffness * displacement - damping * velocity

  const nextVel = velocity + acceleration * clampedDt
  const nextPos = pos + nextVel * clampedDt

  const settled =
    Math.abs(nextPos - target) < 0.0008 && Math.abs(nextVel) < 0.008

  if (settled) {
    return { pos: target, velocity: 0, settled: true }
  }

  return { pos: nextPos, velocity: nextVel, settled: false }
}
