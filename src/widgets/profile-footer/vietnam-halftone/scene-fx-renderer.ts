type TailNode = { x: number; y: number }

type KiteState =
  | {
      type: "sao"
      anchorX: number
      anchorY: number
      baseX: number
      baseY: number
      x: number
      y: number
      vx: number
      vy: number
      angle: number
      phase: number
      scale: number
      tailL: TailNode[]
      tailR: TailNode[]
    }
  | {
      type: "diamond"
      anchorX: number
      anchorY: number
      baseX: number
      baseY: number
      x: number
      y: number
      vx: number
      vy: number
      angle: number
      phase: number
      scale: number
      tail: TailNode[]
    }

type BirdState = {
  x: number
  y: number
  speed: number
  phase: number
  size: number
}

type SkyLanternState = {
  x: number
  y: number
  speed: number
  phase: number
  scale: number
}

type CanalLanternState = {
  t: number
  speed: number
  phase: number
}

export type SceneFxState = {
  kites: KiteState[]
  birds: BirdState[]
  skyLanterns: SkyLanternState[]
  canalLanterns: CanalLanternState[]
}

function makeTail(x: number, y: number, count: number): TailNode[] {
  return Array.from({ length: count }, (_, i) => ({
    x: x + i * 7,
    y: y + i * 4,
  }))
}

function updateTail(
  nodes: TailNode[],
  hx: number,
  hy: number,
  wx: number,
  wy: number,
  seg: number,
  dt: number
) {
  nodes[0].x = hx
  nodes[0].y = hy
  const nowMs = performance.now()
  for (let i = 1; i < nodes.length; i++) {
    const p = nodes[i - 1]
    const cur = nodes[i]
    cur.x += (wx + Math.sin(nowMs * 0.006 + i * 0.7) * 14) * dt
    cur.y += (wy + Math.cos(nowMs * 0.005 + i * 0.6) * 9) * dt
    const dx = cur.x - p.x
    const dy = cur.y - p.y
    const d = Math.hypot(dx, dy) || 1
    cur.x = p.x + (dx / d) * seg
    cur.y = p.y + (dy / d) * seg
  }
}

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  nodes: TailNode[],
  color: string,
  width: number
) {
  ctx.beginPath()
  ctx.moveTo(nodes[0].x, nodes[0].y)
  for (let i = 1; i < nodes.length - 1; i++) {
    ctx.quadraticCurveTo(
      nodes[i].x,
      nodes[i].y,
      (nodes[i].x + nodes[i + 1].x) * 0.5,
      (nodes[i].y + nodes[i + 1].y) * 0.5
    )
  }
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = "round"
  ctx.stroke()
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3
  const step = Math.PI / spikes
  ctx.beginPath()
  ctx.moveTo(cx, cy - outerR)
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR)
    rot += step
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR)
    rot += step
  }
  ctx.closePath()
}

export function createSceneFxState(): SceneFxState {
  return {
    kites: [
      {
        type: "sao",
        anchorX: 0.362 * 960,
        anchorY: 0.728 * 540,
        baseX: 0.515 * 960,
        baseY: 0.495 * 540,
        x: 0.515 * 960,
        y: 0.495 * 540,
        vx: 0,
        vy: 0,
        angle: -0.22,
        phase: 0,
        scale: 0.92,
        tailL: makeTail(0.515 * 960, 0.495 * 540, 12),
        tailR: makeTail(0.515 * 960, 0.495 * 540, 11),
      },
      {
        type: "diamond",
        anchorX: 0.388 * 960,
        anchorY: 0.775 * 540,
        baseX: 0.435 * 960,
        baseY: 0.545 * 540,
        x: 0.435 * 960,
        y: 0.545 * 540,
        vx: 0,
        vy: 0,
        angle: 0.18,
        phase: 2.4,
        scale: 0.68,
        tail: makeTail(0.435 * 960, 0.545 * 540, 10),
      },
    ],
    birds: [
      { x: 180, y: 245, speed: 24, phase: 0.0, size: 6.0 },
      { x: 215, y: 235, speed: 22, phase: 1.4, size: 5.2 },
      { x: 248, y: 252, speed: 25, phase: 2.7, size: 4.8 },
    ],
    skyLanterns: [
      { x: 0.48 * 960, y: 0.68 * 540, speed: 11, phase: 0.2, scale: 1.0 },
      { x: 0.54 * 960, y: 0.58 * 540, speed: 9, phase: 1.9, scale: 0.78 },
      { x: 0.42 * 960, y: 0.62 * 540, speed: 10, phase: 3.4, scale: 0.85 },
    ],
    canalLanterns: [
      { t: 0.1, speed: 0.025, phase: 0.0 },
      { t: 0.38, speed: 0.022, phase: 1.7 },
      { t: 0.68, speed: 0.024, phase: 3.2 },
    ],
  }
}

export function drawDayKitesScene(
  ctx: CanvasRenderingContext2D,
  state: SceneFxState,
  t: number,
  dt: number,
  smoothMouse: { x: number; y: number },
  isHovered: boolean
): void {
  ctx.clearRect(0, 0, 960, 540)
  const gust = Math.sin(t * 1.1) * 16 + Math.sin(t * 2.4) * 7
  const mx = ((smoothMouse.x - 0.5) * 0.95 + 0.5) * 960
  const my = (1.0 - ((smoothMouse.y - 0.5) * 0.95 + 0.5)) * 540

  ctx.strokeStyle = "rgba(255, 252, 245, 0.92)"
  ctx.lineWidth = 1.8
  ctx.lineCap = "round"
  for (const b of state.birds) {
    b.x = (b.x + b.speed * dt) % 1020
    const bx = b.x - 30
    const by = b.y + Math.sin(t * 1.3 + b.phase) * 8
    const fl = Math.sin(t * 7.2 + b.phase) * b.size * 0.65
    ctx.beginPath()
    ctx.moveTo(bx - b.size, by - fl)
    ctx.quadraticCurveTo(bx - b.size * 0.4, by - Math.abs(fl) * 0.5 - 2, bx, by)
    ctx.quadraticCurveTo(
      bx + b.size * 0.4,
      by - Math.abs(fl) * 0.5 - 2,
      bx + b.size,
      by - fl
    )
    ctx.stroke()
  }

  for (const k of state.kites) {
    const tx = k.baseX + Math.sin(t * 0.85 + k.phase) * 26 + gust * 0.35
    const ty = k.baseY + Math.cos(t * 1.15 + k.phase) * 14
    let px = 0
    let py = 0
    if (isHovered) {
      const dx = k.x - mx
      const dy = k.y - my
      const md = Math.hypot(dx, dy)
      if (md < 120 && md > 1) {
        const f = (1 - md / 120) * 55
        px = (dx / md) * f
        py = (dy / md) * f
      }
    }
    k.vx = (k.vx + (tx + px - k.x) * 18 * dt) * Math.exp(-3.8 * dt)
    k.vy = (k.vy + (ty + py - k.y) * 18 * dt) * Math.exp(-3.8 * dt)
    k.x += k.vx * dt
    k.y += k.vy * dt
    k.angle = -0.18 + Math.sin(t * 1.4 + k.phase) * 0.16 + k.vx * 0.004

    ctx.beginPath()
    ctx.moveTo(k.anchorX, k.anchorY)
    ctx.quadraticCurveTo(
      (k.anchorX + k.x) * 0.5 + Math.sin(t * 1.6 + k.phase) * 10,
      (k.anchorY + k.y) * 0.5 + 32,
      k.x,
      k.y + 4
    )
    ctx.strokeStyle = "rgba(255, 250, 238, 0.58)"
    ctx.lineWidth = 1.25
    ctx.stroke()

    if (k.type === "sao") {
      const cA = Math.cos(k.angle)
      const sA = Math.sin(k.angle)
      updateTail(
        k.tailL,
        k.x + (-14 * cA - 8 * sA),
        k.y + (-14 * sA + 8 * cA),
        42 + gust,
        20,
        7.2,
        dt
      )
      updateTail(
        k.tailR,
        k.x + (14 * cA - 8 * sA),
        k.y + (14 * sA + 8 * cA),
        46 + gust,
        24,
        7.0,
        dt
      )
      drawRibbon(ctx, k.tailL, "rgba(235, 72, 62, 0.92)", 2.5)
      drawRibbon(ctx, k.tailR, "rgba(252, 211, 77, 0.92)", 2.3)
      ctx.save()
      ctx.translate(k.x, k.y)
      ctx.rotate(k.angle)
      ctx.scale(k.scale, k.scale)
      ctx.beginPath()
      ctx.moveTo(-26, 7)
      ctx.quadraticCurveTo(0, -18, 26, 7)
      ctx.quadraticCurveTo(0, 0, -26, 7)
      ctx.closePath()
      ctx.fillStyle = "#fff8e7"
      ctx.fill()
      ctx.strokeStyle = "#d93829"
      ctx.lineWidth = 2.2
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-9, 1)
      ctx.quadraticCurveTo(0, -10, 9, 1)
      ctx.quadraticCurveTo(0, -1, -9, 1)
      ctx.fillStyle = "#e63946"
      ctx.fill()
      ctx.restore()
    } else {
      updateTail(
        k.tail,
        k.x - Math.sin(k.angle) * 14,
        k.y + Math.cos(k.angle) * 14,
        38 + gust,
        22,
        6.5,
        dt
      )
      drawRibbon(ctx, k.tail, "rgba(255, 244, 214, 0.9)", 1.8)
      ctx.save()
      ctx.translate(k.x, k.y)
      ctx.rotate(k.angle)
      ctx.scale(k.scale, k.scale)
      ctx.beginPath()
      ctx.moveTo(0, -18)
      ctx.lineTo(15, 0)
      ctx.lineTo(0, 22)
      ctx.lineTo(-15, 0)
      ctx.closePath()
      ctx.fillStyle = "#f97316"
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(0, -18)
      ctx.lineTo(15, 0)
      ctx.lineTo(0, 22)
      ctx.closePath()
      ctx.fillStyle = "#facc15"
      ctx.fill()
      ctx.restore()
    }
  }
}

export function drawNightLanternsScene(
  ctx: CanvasRenderingContext2D,
  state: SceneFxState,
  t: number,
  dt: number
): void {
  ctx.clearRect(0, 0, 960, 540)
  const hx = 0.362 * 960 + Math.sin(t * 2.2) * 2.5
  const hy = 0.715 * 540 + Math.cos(t * 2.6) * 2.0
  const pulse = 0.88 + 0.12 * Math.sin(t * 6.5)

  const halo = ctx.createRadialGradient(hx, hy, 2, hx, hy, 44 * pulse)
  halo.addColorStop(0, "rgba(255, 220, 110, 0.95)")
  halo.addColorStop(0.35, "rgba(255, 135, 50, 0.45)")
  halo.addColorStop(1, "rgba(255, 100, 30, 0)")
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(hx, hy, 44 * pulse, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = "#92400e"
  ctx.lineWidth = 2.0
  ctx.beginPath()
  ctx.moveTo(0.362 * 960, 0.736 * 540)
  ctx.lineTo(hx, hy + 8)
  ctx.stroke()

  ctx.save()
  ctx.translate(hx, hy)
  ctx.rotate(Math.sin(t * 2.0) * 0.14)
  drawStar(ctx, 0, 0, 5, 13, 5.5)
  ctx.fillStyle = "#ef4444"
  ctx.fill()
  ctx.strokeStyle = "#fde047"
  ctx.lineWidth = 1.6
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2)
  ctx.fillStyle = "#fef9c3"
  ctx.fill()
  ctx.restore()

  for (const cl of state.canalLanterns) {
    cl.t = (cl.t + cl.speed * dt) % 1.0
    const u = cl.t
    const lx = (0.77 - u * 0.28 + Math.sin(u * 5.0 + cl.phase) * 0.015) * 960
    const ly = (0.77 + u * 0.21) * 540
    const sc = 0.55 + u * 0.65
    const fl = 0.85 + 0.15 * Math.sin(t * 5.5 + cl.phase)
    const refG = ctx.createRadialGradient(
      lx,
      ly + 4 * sc,
      1,
      lx,
      ly + 4 * sc,
      20 * sc * fl
    )
    refG.addColorStop(0, "rgba(255, 205, 100, 0.78)")
    refG.addColorStop(0.5, "rgba(255, 120, 90, 0.30)")
    refG.addColorStop(1, "rgba(255, 100, 50, 0)")
    ctx.fillStyle = refG
    ctx.beginPath()
    ctx.ellipse(lx, ly + 3 * sc, 20 * sc * fl, 9 * sc * fl, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = "#f472b6"
    ctx.beginPath()
    ctx.ellipse(lx, ly, 6.5 * sc, 3.2 * sc, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "#fef08a"
    ctx.beginPath()
    ctx.arc(lx, ly - 1.5 * sc, 2.2 * sc, 0, Math.PI * 2)
    ctx.fill()
  }

  for (const sl of state.skyLanterns) {
    sl.y -= sl.speed * dt
    if (sl.y < 0.44 * 540) sl.y = 0.7 * 540
    const lx = sl.x + Math.sin(t * 0.9 + sl.phase) * 14
    const ly = sl.y
    const fade =
      Math.min(1, (0.7 * 540 - ly) / 25) * Math.min(1, (ly - 0.44 * 540) / 30)
    const glow = 0.85 + 0.15 * Math.sin(t * 6.0 + sl.phase)
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 22 * sl.scale * glow)
    g.addColorStop(0, `rgba(255, 225, 130, ${0.85 * fade})`)
    g.addColorStop(0.5, `rgba(255, 140, 50, ${0.32 * fade})`)
    g.addColorStop(1, "rgba(255, 120, 40, 0)")
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(lx, ly, 22 * sl.scale * glow, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = `rgba(255, 210, 120, ${0.95 * fade})`
    ctx.beginPath()
    ctx.roundRect(
      lx - 4.5 * sl.scale,
      ly - 6 * sl.scale,
      9 * sl.scale,
      11 * sl.scale,
      3
    )
    ctx.fill()
  }
}
