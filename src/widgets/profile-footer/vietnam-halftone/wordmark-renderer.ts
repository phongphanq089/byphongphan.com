export type LetterState = {
  ch: string
  font: string
  x: number
  normX: number
  y: number
  vy: number
  rot: number
  vrot: number
  scale: number
  vscale: number
}

export function createWordmarkLetters(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  word: string
): LetterState[] {
  const cleanWord = word.trim() || "byphongphan"
  const fontSize = Math.min(
    240,
    Math.max(125, Math.floor(1900 / cleanWord.length))
  )
  const font = `900 ${fontSize}px "Arial Black", "Segoe UI", system-ui, -apple-system, sans-serif`
  ctx.font = font
  const track = -fontSize * 0.035

  let totalW = 0
  const widths: number[] = []
  for (let i = 0; i < cleanWord.length; i++) {
    const w = ctx.measureText(cleanWord[i]).width
    widths.push(w)
    totalW += w + (i < cleanWord.length - 1 ? track : 0)
  }

  let cx = (canvasWidth - totalW) / 2
  return cleanWord.split("").map((ch, i) => {
    const w = widths[i]
    const centerX = cx + w / 2
    cx += w + track
    return {
      ch,
      font,
      x: centerX,
      normX: centerX / canvasWidth,
      y: 0,
      vy: 0,
      rot: 0,
      vrot: 0,
      scale: 1,
      vscale: 0,
    }
  })
}

export function stepWordmarkSprings(
  letters: LetterState[],
  targetMouseX: number,
  isHovered: boolean,
  dt: number
): boolean {
  let needsRedraw = false
  for (const l of letters) {
    const lx = 0.03 + l.normX * 0.94
    let gY = 0
    let gR = 0
    let gS = 1
    if (isHovered) {
      const dx = targetMouseX - lx
      const inf = Math.exp(-(dx * dx) / (2.0 * 0.072 * 0.072))
      gY = -74.0 * inf
      gS = 1.0 + 0.07 * inf
      gR = Math.max(-0.07, Math.min(0.07, -dx * 0.6)) * inf
    }
    l.vy = (l.vy + (gY - l.y) * 340 * dt) * Math.exp(-12.5 * dt)
    l.y += l.vy * dt
    l.vrot = (l.vrot + (gR - l.rot) * 260 * dt) * Math.exp(-13 * dt)
    l.rot += l.vrot * dt
    l.vscale = (l.vscale + (gS - l.scale) * 260 * dt) * Math.exp(-13 * dt)
    l.scale += l.vscale * dt
    if (Math.abs(l.vy) > 0.05 || Math.abs(gY - l.y) > 0.05) {
      needsRedraw = true
    }
  }
  return needsRedraw
}

export function drawWordmarkCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  letters: LetterState[]
): void {
  ctx.clearRect(0, 0, width, height)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const baseY = height * 0.59
  for (const l of letters) {
    ctx.save()
    ctx.font = l.font
    ctx.translate(l.x, baseY + l.y)
    ctx.rotate(l.rot)
    ctx.scale(l.scale, l.scale)
    ctx.shadowColor = "rgba(20, 35, 70, 0.25)"
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 6
    ctx.fillStyle = "#ffffff"
    ctx.fillText(l.ch, 0, 0)
    ctx.restore()
  }
}
