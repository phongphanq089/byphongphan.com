export const PP_VIEW_W = 964
export const PP_VIEW_H = 444

const KAPPA = 0.62 // Muscular superellipse D-curve tension
const BULLET_K = 0.56 // Semicircular bullet cap tension for inner counters

export interface PPCantileverConfig {
  frameW: number
  frameH: number
  stem1W: number
  slitW: number
  slitRise: number
  topBar1: number
  counter1H: number
  bowl1H: number
  seamH: number
  wall1: number
  curveRx: number
  stem2W: number
  bowl2H: number
  counter2H: number
}

export interface PPCantileverDerived {
  originX: number
  originY: number
  slitLeftX: number
  slitRightX: number
  p1BottomY: number
  slitTopY: number
  p2TopY: number
  p2StemRightX: number
  p2BottomY: number
  counter1LeftX: number
  counter1RightX: number
  counter2TopY: number
  counter2RightX: number
  rx1: number
  rx2: number
}

export const DEFAULT_PP_CONFIG: PPCantileverConfig = {
  frameW: 920,
  frameH: 424,
  stem1W: 200,
  slitW: 18,
  slitRise: 34,
  topBar1: 70,
  counter1H: 42,
  bowl1H: 192,
  seamH: 20,
  wall1: 114,
  curveRx: 96,
  stem2W: 292,
  bowl2H: 170,
  counter2H: 40,
}

export const PP_VARIANTS: readonly PPCantileverConfig[] = [
  DEFAULT_PP_CONFIG,
  // Cantilever
  {
    frameW: 920,
    frameH: 424,
    stem1W: 210,
    slitW: 18,
    slitRise: 62,
    topBar1: 68,
    counter1H: 46,
    bowl1H: 214,
    seamH: 48,
    wall1: 120,
    curveRx: 104,
    stem2W: 168,
    bowl2H: 116,
    counter2H: 30,
  },
  // Monolith
  {
    frameW: 920,
    frameH: 424,
    stem1W: 230,
    slitW: 12,
    slitRise: 46,
    topBar1: 82,
    counter1H: 24,
    bowl1H: 208,
    seamH: 0,
    wall1: 136,
    curveRx: 88,
    stem2W: 260,
    bowl2H: 216,
    counter2H: 22,
  },
  // Kinetic Split
  {
    frameW: 920,
    frameH: 424,
    stem1W: 172,
    slitW: 28,
    slitRise: 18,
    topBar1: 58,
    counter1H: 64,
    bowl1H: 188,
    seamH: 34,
    wall1: 96,
    curveRx: 78,
    stem2W: 196,
    bowl2H: 158,
    counter2H: 52,
  },
  // Swiss Blade
  {
    frameW: 948,
    frameH: 386,
    stem1W: 184,
    slitW: 14,
    slitRise: 28,
    topBar1: 62,
    counter1H: 34,
    bowl1H: 176,
    seamH: 18,
    wall1: 92,
    curveRx: 44,
    stem2W: 340,
    bowl2H: 156,
    counter2H: 32,
  },
  // Heavy Badge
  {
    frameW: 790,
    frameH: 424,
    stem1W: 236,
    slitW: 20,
    slitRise: 52,
    topBar1: 76,
    counter1H: 36,
    bowl1H: 204,
    seamH: 22,
    wall1: 132,
    curveRx: 100,
    stem2W: 228,
    bowl2H: 162,
    counter2H: 34,
  },
]

export const clampValue = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v))

const r2 = (n: number) => Math.round(n * 100) / 100

export const easeInOutQuint = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2

export function clampPPConfig(raw: PPCantileverConfig): {
  clamped: PPCantileverConfig
  derived: PPCantileverDerived
} {
  const frameW = clampValue(raw.frameW, 580, 960)
  const frameH = clampValue(raw.frameH, 320, 424)

  const originX = (PP_VIEW_W - frameW) / 2
  const originY = (PP_VIEW_H - frameH) / 2

  const bowl1HMin = Math.max(132, Math.round(frameH * 0.34))
  const bowl1HMax = Math.min(frameH - 108, Math.round(frameH * 0.62))
  const bowl1H = clampValue(raw.bowl1H, bowl1HMin, bowl1HMax)

  const stem1WMin = Math.max(100, Math.round(frameW * 0.14))
  const stem1WMax = Math.min(Math.round(frameW * 0.34), frameW - 320)
  const stem1W = clampValue(raw.stem1W, stem1WMin, stem1WMax)

  const slitWMin = 8
  const slitWMax = Math.max(slitWMin, Math.min(56, frameW - stem1W - 260))
  const slitW = clampValue(raw.slitW, slitWMin, slitWMax)

  const topBar1Min = 32
  const topBar1Max = Math.max(
    topBar1Min,
    Math.min(110, Math.round(bowl1H * 0.48))
  )
  const topBar1 = clampValue(raw.topBar1, topBar1Min, topBar1Max)

  const counter1HMin = 12
  const counter1HMax = Math.max(counter1HMin, bowl1H - topBar1 - 36)
  const counter1H = clampValue(raw.counter1H, counter1HMin, counter1HMax)

  const slitRiseMax = Math.max(0, bowl1H - (topBar1 + counter1H + 16))
  const slitRise = clampValue(raw.slitRise, 0, slitRiseMax)

  const seamHMax = Math.max(0, Math.min(64, frameH - bowl1H - 88))
  const seamH = clampValue(raw.seamH, 0, seamHMax)

  const slitLeftX = stem1W
  const slitRightX = stem1W + slitW
  const counter1LeftX = slitRightX + 18

  const wall1Min = 52
  const wall1Max = Math.max(
    wall1Min,
    Math.min(200, frameW - counter1LeftX - 48)
  )
  const wall1 = clampValue(raw.wall1, wall1Min, wall1Max)

  const curveRxMin = 28
  const curveRxMax = Math.max(
    curveRxMin,
    Math.min(Math.round(bowl1H / 2), Math.round((frameW - slitRightX) * 0.42))
  )
  const curveRx = clampValue(raw.curveRx, curveRxMin, curveRxMax)

  const stem2WMin = 84
  const stem2WMax = Math.max(stem2WMin, frameW - slitRightX - 150)
  const stem2W = clampValue(raw.stem2W, stem2WMin, stem2WMax)

  const p2AvailH = frameH - (bowl1H + seamH)
  const bowl2HMin = Math.min(p2AvailH, 84)
  const bowl2HMax = Math.max(bowl2HMin, p2AvailH)
  const bowl2H = clampValue(raw.bowl2H, bowl2HMin, bowl2HMax)

  const counter2HMin = 12
  const counter2HMax = Math.max(counter2HMin, bowl2H - 48)
  const counter2H = clampValue(raw.counter2H, counter2HMin, counter2HMax)

  const clamped: PPCantileverConfig = {
    frameW,
    frameH,
    stem1W,
    slitW,
    slitRise,
    topBar1,
    counter1H,
    bowl1H,
    seamH,
    wall1,
    curveRx,
    stem2W,
    bowl2H,
    counter2H,
  }

  const p1BottomY = bowl1H
  const slitTopY = p1BottomY - slitRise
  const p2TopY = p1BottomY + seamH
  const p2StemRightX = slitRightX + stem2W
  const p2BottomY = p2TopY + bowl2H
  const counter1RightX = frameW - wall1

  const wall2 = clampValue(
    Math.round(wall1 * (bowl2H / bowl1H)),
    44,
    Math.max(48, frameW - p2StemRightX - 36)
  )
  const counter2RightX = frameW - wall2
  const counter2TopY = p2TopY + (bowl2H - counter2H) / 2

  const rx1 = Math.min(curveRx, bowl1H / 2, (frameW - slitRightX) * 0.48)
  const rx2 = Math.min(curveRx, bowl2H / 2, (frameW - p2StemRightX) * 0.62)

  return {
    clamped,
    derived: {
      originX,
      originY,
      slitLeftX,
      slitRightX,
      p1BottomY,
      slitTopY,
      p2TopY,
      p2StemRightX,
      p2BottomY,
      counter1LeftX,
      counter1RightX,
      counter2TopY,
      counter2RightX,
      rx1,
      rx2,
    },
  }
}

function buildRightDCurveCW(
  rightX: number,
  topY: number,
  botY: number,
  rx: number
) {
  const ry = (botY - topY) / 2
  const midY = topY + ry
  const safeRx = Math.max(1, rx)

  return [
    `C ${r2(rightX - safeRx + KAPPA * safeRx)} ${r2(topY)} ${r2(rightX)} ${r2(
      midY - KAPPA * ry
    )} ${r2(rightX)} ${r2(midY)}`,
    `C ${r2(rightX)} ${r2(midY + KAPPA * ry)} ${r2(rightX - safeRx + KAPPA * safeRx)} ${r2(
      botY
    )} ${r2(rightX - safeRx)} ${r2(botY)}`,
  ].join(" ")
}

function buildBulletCounterCCW(
  left: number,
  top: number,
  right: number,
  bottom: number
) {
  const h = bottom - top
  const w = right - left
  if (h < 2 || w < 4) return ""
  const r = Math.min(h / 2, w * 0.45)
  const midY = top + h / 2

  return [
    `M ${r2(left)} ${r2(top)}`,
    `L ${r2(left)} ${r2(bottom)}`,
    `L ${r2(right - r)} ${r2(bottom)}`,
    `C ${r2(right - r + BULLET_K * r)} ${r2(bottom)} ${r2(right)} ${r2(
      midY + BULLET_K * r
    )} ${r2(right)} ${r2(midY)}`,
    `C ${r2(right)} ${r2(midY - BULLET_K * r)} ${r2(right - r + BULLET_K * r)} ${r2(
      top
    )} ${r2(right - r)} ${r2(top)}`,
    "Z",
  ].join(" ")
}

export function buildPPCompoundPath(
  c: PPCantileverConfig,
  d: PPCantileverDerived
): string {
  const { frameW, frameH, topBar1, counter1H, seamH, slitRise, counter2H } = c
  const {
    slitLeftX,
    slitRightX,
    p1BottomY,
    slitTopY,
    p2TopY,
    p2StemRightX,
    p2BottomY,
    counter1LeftX,
    counter1RightX,
    counter2TopY,
    counter2RightX,
    rx1,
    rx2,
  } = d

  const subpaths: string[] = []

  if (seamH < 1) {
    const outer = [
      "M 0 0",
      `L ${r2(frameW - rx1)} 0`,
      buildRightDCurveCW(frameW, 0, p1BottomY, rx1),
      `L ${r2(frameW - rx2)} ${r2(p1BottomY)}`,
      buildRightDCurveCW(frameW, p1BottomY, p2BottomY, rx2),
    ]

    if (p2BottomY < frameH - 1) {
      outer.push(
        `L ${r2(p2StemRightX)} ${r2(p2BottomY)}`,
        `L ${r2(p2StemRightX)} ${r2(frameH)}`
      )
    }

    outer.push(
      `L ${r2(slitRightX)} ${r2(frameH)}`,
      `L ${r2(slitRightX)} ${r2(slitTopY)}`,
      `L ${r2(slitLeftX)} ${r2(slitTopY)}`,
      `L ${r2(slitLeftX)} ${r2(frameH)}`,
      `L 0 ${r2(frameH)}`,
      "Z"
    )
    subpaths.push(outer.join(" "))
  } else {
    const p1Outer = [
      "M 0 0",
      `L ${r2(frameW - rx1)} 0`,
      buildRightDCurveCW(frameW, 0, p1BottomY, rx1),
    ]

    if (slitRise > 0.5) {
      p1Outer.push(
        `L ${r2(slitRightX)} ${r2(p1BottomY)}`,
        `L ${r2(slitRightX)} ${r2(slitTopY)}`,
        `L ${r2(slitLeftX)} ${r2(slitTopY)}`,
        `L ${r2(slitLeftX)} ${r2(frameH)}`
      )
    } else {
      p1Outer.push(
        `L ${r2(slitLeftX)} ${r2(p1BottomY)}`,
        `L ${r2(slitLeftX)} ${r2(frameH)}`
      )
    }
    p1Outer.push(`L 0 ${r2(frameH)}`, "Z")
    subpaths.push(p1Outer.join(" "))

    const p2Outer = [
      `M ${r2(slitRightX)} ${r2(p2TopY)}`,
      `L ${r2(frameW - rx2)} ${r2(p2TopY)}`,
      buildRightDCurveCW(frameW, p2TopY, p2BottomY, rx2),
    ]

    if (p2BottomY < frameH - 1) {
      p2Outer.push(
        `L ${r2(p2StemRightX)} ${r2(p2BottomY)}`,
        `L ${r2(p2StemRightX)} ${r2(frameH)}`
      )
    }
    p2Outer.push(`L ${r2(slitRightX)} ${r2(frameH)}`, "Z")
    subpaths.push(p2Outer.join(" "))
  }

  const c1 = buildBulletCounterCCW(
    counter1LeftX,
    topBar1,
    counter1RightX,
    topBar1 + counter1H
  )
  if (c1) subpaths.push(c1)

  const c2 = buildBulletCounterCCW(
    p2StemRightX,
    counter2TopY,
    counter2RightX,
    counter2TopY + counter2H
  )
  if (c2) subpaths.push(c2)

  return subpaths.join(" ")
}

export function interpolatePPConfig(
  from: PPCantileverConfig,
  to: PPCantileverConfig,
  t: number
): PPCantileverConfig {
  return {
    frameW: from.frameW + (to.frameW - from.frameW) * t,
    frameH: from.frameH + (to.frameH - from.frameH) * t,
    stem1W: from.stem1W + (to.stem1W - from.stem1W) * t,
    slitW: from.slitW + (to.slitW - from.slitW) * t,
    slitRise: from.slitRise + (to.slitRise - from.slitRise) * t,
    topBar1: from.topBar1 + (to.topBar1 - from.topBar1) * t,
    counter1H: from.counter1H + (to.counter1H - from.counter1H) * t,
    bowl1H: from.bowl1H + (to.bowl1H - from.bowl1H) * t,
    seamH: from.seamH + (to.seamH - from.seamH) * t,
    wall1: from.wall1 + (to.wall1 - from.wall1) * t,
    curveRx: from.curveRx + (to.curveRx - from.curveRx) * t,
    stem2W: from.stem2W + (to.stem2W - from.stem2W) * t,
    bowl2H: from.bowl2H + (to.bowl2H - from.bowl2H) * t,
    counter2H: from.counter2H + (to.counter2H - from.counter2H) * t,
  }
}
