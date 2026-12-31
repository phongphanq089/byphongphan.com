import type { GameColorPalette } from "./colors"
import {
  BASE_BRICK_GAP,
  BASE_BRICK_HEIGHT,
  BASE_BRICK_WIDTH,
  RETRO_404_MATRIX,
} from "./constants"
import type { Brick, Particle } from "./types"

export function create404Bricks(
  canvasWidth: number,
  canvasHeight: number,
  colors: GameColorPalette
): Brick[] {
  const bricks: Brick[] = []
  const rows = RETRO_404_MATRIX.length
  const cols = RETRO_404_MATRIX[0].length

  // Calculate responsive brick sizing so "404" is big, bold, and centered
  const availableWidth = Math.max(300, canvasWidth - 48)

  let gap = BASE_BRICK_GAP
  let brickWidth = BASE_BRICK_WIDTH
  let brickHeight = BASE_BRICK_HEIGHT

  if (canvasWidth < 600) {
    gap = 4
    brickWidth = Math.max(
      16,
      Math.floor((availableWidth - (cols - 1) * gap) / cols)
    )
    brickHeight = Math.max(12, Math.floor(brickWidth * 0.5))
  } else if (canvasWidth < 960) {
    gap = 6
    brickWidth = Math.min(
      42,
      Math.floor((availableWidth - (cols - 1) * gap) / cols)
    )
    brickHeight = Math.round(brickWidth * 0.46)
  } else {
    // Large viewports: substantial, punchy, arcade-scale 404
    gap = BASE_BRICK_GAP
    brickWidth = Math.min(
      56,
      Math.max(46, Math.floor((availableWidth - (cols - 1) * gap) / cols))
    )
    brickHeight = Math.round(brickWidth * 0.46)
  }

  const totalGridWidth = cols * brickWidth + (cols - 1) * gap
  const startX = (canvasWidth - totalGridWidth) / 2
  const startY = Math.max(48, Math.min(130, canvasHeight * 0.16))

  for (let r = 0; r < rows; r++) {
    const rowColor = colors.brickRows[r % colors.brickRows.length]
    const rowPoints = (rows - r) * 10

    for (let c = 0; c < cols; c++) {
      if (RETRO_404_MATRIX[r][c] === 1) {
        const x = startX + c * (brickWidth + gap)
        const y = startY + r * (brickHeight + gap)

        bricks.push({
          id: `brick-${r}-${c}`,
          x,
          y,
          width: brickWidth,
          height: brickHeight,
          rowIndex: r,
          color: rowColor,
          points: rowPoints,
          isDestroyed: false,
        })
      }
    }
  }

  // Pick 3 evenly distributed bricks (left "4", middle "0", right "4") as bombs
  if (bricks.length >= 9) {
    const thirds = [
      bricks.slice(0, Math.floor(bricks.length / 3)),
      bricks.slice(
        Math.floor(bricks.length / 3),
        Math.floor((bricks.length * 2) / 3)
      ),
      bricks.slice(Math.floor((bricks.length * 2) / 3)),
    ]

    for (const group of thirds) {
      const pick = group[Math.floor(Math.random() * group.length)]
      if (pick) {
        pick.isBomb = true
        pick.points = 50
      }
    }
  }

  return bricks
}

export function createExplosionParticles(
  originX: number,
  originY: number,
  bricks: Brick[],
  sparkColor: string
): Particle[] {
  const particles: Particle[] = []
  const blastColors = ["#ef4444", "#f97316", sparkColor, "#ffffff"]

  // Central fireball burst from the hit bomb
  for (let i = 0; i < 36; i++) {
    const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.25
    const speed = 2.5 + Math.random() * 6.5
    particles.push({
      x: originX,
      y: originY,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 4,
      color: blastColors[i % blastColors.length],
      life: 0,
      maxLife: 28 + Math.random() * 24,
    })
  }

  // Shatter particles for every remaining brick
  for (const brick of bricks) {
    const cx = brick.x + brick.width / 2
    const cy = brick.y + brick.height / 2
    const dxBase = cx - originX
    const dyBase = cy - originY
    const dist = Math.hypot(dxBase, dyBase) || 1
    const nx = dxBase / dist
    const ny = dyBase / dist

    for (let i = 0; i < 6; i++) {
      const spread = (Math.random() - 0.5) * 2.4
      const speed = 1.8 + Math.random() * 4.5
      particles.push({
        x: brick.x + Math.random() * brick.width,
        y: brick.y + Math.random() * brick.height,
        dx: nx * speed + spread,
        dy: ny * speed + spread - 0.6,
        size: 2 + Math.random() * 3.5,
        color: brick.isBomb ? sparkColor : brick.color,
        life: 0,
        maxLife: 24 + Math.random() * 22,
      })
    }
  }

  return particles
}

export function updateParticles(particles: Particle[]): Particle[] {
  return particles.filter((p) => {
    p.x += p.dx
    p.y += p.dy
    p.life += 1
    return p.life < p.maxLife
  })
}
