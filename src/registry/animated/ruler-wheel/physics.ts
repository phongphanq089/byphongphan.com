export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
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
