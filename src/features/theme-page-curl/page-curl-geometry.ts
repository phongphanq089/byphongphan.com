import type { EditorialTheme } from "@/shared/config/editorial-themes"

export type Point2D = {
  x: number
  y: number
}

type RgbTuple = readonly [number, number, number]

function parseHexRgb(hex: string): RgbTuple {
  const clean = hex.replace("#", "").trim()
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0] + clean[0], 16)
    const g = Number.parseInt(clean[1] + clean[1], 16)
    const b = Number.parseInt(clean[2] + clean[2], 16)
    return [r || 16, g || 16, b || 20]
  }
  if (clean.length >= 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16)
    const g = Number.parseInt(clean.slice(2, 4), 16)
    const b = Number.parseInt(clean.slice(4, 6), 16)
    return [r || 16, g || 16, b || 20]
  }
  return [24, 24, 28]
}

function shiftRgb([r, g, b]: RgbTuple, delta: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  return `rgb(${clamp(r + delta)}, ${clamp(g + delta)}, ${clamp(b + delta)})`
}

/**
 * Derives `[mid, highlight, shadow]` paper back-face shades from any palette's base background.
 */
export function deriveBackPaperShades(
  theme: EditorialTheme
): readonly [string, string, string] {
  const rgb = parseHexRgb(theme.bg)
  if (theme.isNight) {
    return [shiftRgb(rgb, 24), shiftRgb(rgb, 56), shiftRgb(rgb, -6)]
  }
  return [shiftRgb(rgb, -14), shiftRgb(rgb, 18), shiftRgb(rgb, -36)]
}

/**
 * Keeps the curled spine anchored to the left edge (x = 0) while dragging.
 */
export function clampCurlPoint(
  x: number,
  y: number,
  w: number,
  h: number,
  isFlipping: boolean
): Point2D {
  let cx = Math.min(w - 4, Math.max(-w * 0.85, x))
  let cy = Math.min(h - 4, Math.max(-h * 0.35, y))
  const dx = cx
  const dy = cy - h
  const dist = Math.hypot(dx, dy)
  if (dist > w && !isFlipping) {
    cx = (dx / dist) * w
    cy = h + (dy / dist) * w
  }
  return { x: cx, y: cy }
}

/**
 * Sutherland-Hodgman half-plane clip of rectangle `[0..w] x [0..h]`.
 * `keepSide: 1` keeps the peeled corner `(p - M) · n >= 0`, `-1` keeps the unpeeled page.
 */
export function clipRectHalfPlane(
  w: number,
  h: number,
  mx: number,
  my: number,
  nx: number,
  ny: number,
  keepSide: 1 | -1
): Point2D[] {
  const rect: readonly Point2D[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ]
  const out: Point2D[] = []
  const evalSide = (pt: Point2D) =>
    ((pt.x - mx) * nx + (pt.y - my) * ny) * keepSide

  for (let i = 0; i < 4; i++) {
    const a = rect[i]
    const b = rect[(i + 1) % 4]
    const da = evalSide(a)
    const db = evalSide(b)
    const inA = da >= -1e-6
    const inB = db >= -1e-6
    if (inA) out.push(a)
    if (inA !== inB) {
      const t = da / (da - db)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  return out
}

export function reflectPolygon(
  poly: readonly Point2D[],
  mx: number,
  my: number,
  ux: number,
  uy: number
): Point2D[] {
  return poly.map((pt) => {
    const d = (pt.x - mx) * ux + (pt.y - my) * uy
    return { x: pt.x - 2 * d * ux, y: pt.y - 2 * d * uy }
  })
}

function tracePolygon(ctx: CanvasRenderingContext2D, poly: readonly Point2D[]) {
  ctx.beginPath()
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]
    if (i === 0) ctx.moveTo(p.x, p.y)
    else ctx.lineTo(p.x, p.y)
  }
  ctx.closePath()
}

/**
 * Draws multi-pass offset drop shadow without `ctx.shadowBlur` to avoid CPU/GPU Gaussian blur overhead.
 */
function drawFastFlapShadow(
  ctx: CanvasRenderingContext2D,
  flapPoly: readonly Point2D[],
  ux: number,
  uy: number,
  dist: number
) {
  const spread = Math.min(18, 4 + dist * 0.03)
  const layers = [
    { offset: spread * 1.15, alpha: 0.06 },
    { offset: spread * 0.65, alpha: 0.11 },
    { offset: spread * 0.28, alpha: 0.16 },
  ] as const

  for (const layer of layers) {
    ctx.save()
    ctx.translate(-ux * layer.offset, -uy * layer.offset)
    tracePolygon(ctx, flapPoly)
    ctx.fillStyle = `rgba(0, 0, 0, ${layer.alpha})`
    ctx.fill()
    ctx.restore()
  }
}

function drawCurledFlap(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  px: number,
  py: number,
  mx: number,
  my: number,
  ux: number,
  uy: number,
  dist: number,
  peeledPoly: readonly Point2D[],
  flapPoly: readonly Point2D[],
  curTheme: EditorialTheme
) {
  const shades = deriveBackPaperShades(curTheme)
  const depth = Math.min(1, dist / (Math.hypot(w, h) * 0.85))

  // 1. Cast fold shadow onto peeled region
  ctx.save()
  tracePolygon(ctx, peeledPoly)
  ctx.clip()
  const shadowW = Math.min(72, 14 + dist * 0.15)
  const underShadow = ctx.createLinearGradient(
    mx,
    my,
    mx + ux * shadowW,
    my + uy * shadowW
  )
  const alphaMul = 1 - depth * 0.35
  underShadow.addColorStop(0, `rgba(0, 0, 0, ${(0.4 * alphaMul).toFixed(2)})`)
  underShadow.addColorStop(
    0.38,
    `rgba(0, 0, 0, ${(0.14 * alphaMul).toFixed(2)})`
  )
  underShadow.addColorStop(1, "rgba(0, 0, 0, 0)")
  ctx.fillStyle = underShadow
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  // 2. Soft drop shadow cast by lifted flap onto current page
  drawFastFlapShadow(ctx, flapPoly, ux, uy, dist)

  // 3. Cylindrical 3D paper-curl shading on flap back-face
  ctx.save()
  tracePolygon(ctx, flapPoly)
  ctx.clip()
  const span = Math.max(16, Math.hypot(px - mx, py - my))
  const cylGrad = ctx.createLinearGradient(
    mx,
    my,
    mx - ux * span,
    my - uy * span
  )
  cylGrad.addColorStop(0.0, shades[2])
  cylGrad.addColorStop(0.15, shades[0])
  cylGrad.addColorStop(0.32, shades[1])
  cylGrad.addColorStop(0.6, shades[0])
  cylGrad.addColorStop(1.0, shades[2])
  ctx.fillStyle = cylGrad
  ctx.fillRect(0, 0, w, h)

  tracePolygon(ctx, flapPoly)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)"
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
}

/**
 * Renders the full-viewport active curl flap & fold shadow.
 * Returns the peeled polygon so the caller can clip the cloned under-layer.
 */
export function drawActivePageCurl(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  px: number,
  py: number,
  curTheme: EditorialTheme
): Point2D[] {
  ctx.clearRect(0, 0, w, h)
  const dx = w - px
  const dy = h - py
  const dist = Math.hypot(dx, dy)
  if (dist < 2) return []

  const mx = (px + w) * 0.5
  const my = (py + h) * 0.5
  const ux = dx / dist
  const uy = dy / dist

  const peeledPoly = clipRectHalfPlane(w, h, mx, my, ux, uy, 1)
  if (peeledPoly.length < 3) return []

  const flapPoly = reflectPolygon(peeledPoly, mx, my, ux, uy)
  drawCurledFlap(
    ctx,
    w,
    h,
    px,
    py,
    mx,
    my,
    ux,
    uy,
    dist,
    peeledPoly,
    flapPoly,
    curTheme
  )

  return peeledPoly
}

/**
 * Renders the compact corner-peek canvas (`size x size`) for idle & hover states.
 */
export function drawCornerPeek(
  ctx: CanvasRenderingContext2D,
  size: number,
  peelOffset: number,
  curTheme: EditorialTheme,
  nextTheme: EditorialTheme
) {
  ctx.clearRect(0, 0, size, size)
  if (peelOffset < 2) return

  const px = size - peelOffset
  const py = size - peelOffset
  const dx = size - px
  const dy = size - py
  const dist = Math.hypot(dx, dy)
  if (dist < 2) return

  const mx = (px + size) * 0.5
  const my = (py + size) * 0.5
  const ux = dx / dist
  const uy = dy / dist

  const peeledPoly = clipRectHalfPlane(size, size, mx, my, ux, uy, 1)
  if (peeledPoly.length < 3) return

  // Fill exposed corner with next theme's background
  ctx.save()
  tracePolygon(ctx, peeledPoly)
  ctx.fillStyle = nextTheme.bg
  ctx.fill()
  ctx.restore()

  const flapPoly = reflectPolygon(peeledPoly, mx, my, ux, uy)
  drawCurledFlap(
    ctx,
    size,
    size,
    px,
    py,
    mx,
    my,
    ux,
    uy,
    dist,
    peeledPoly,
    flapPoly,
    curTheme
  )
}
