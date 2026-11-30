"use client"

import { useRef, type ReactNode } from "react"

import { roundRect, scaleOptics } from "./draw"
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
  type Spring,
} from "./physics"
import type { GlassTokens } from "./tokens"
import { useGlassCanvas } from "./useGlassCanvas"

export const GLASS_CAP_BOX = 100
const MARGIN = { x: 40, top: 40, bottom: 120 }
const CAP = 1.2
const REST_BEND = 0.55

export type UseGlassCapOptions = {
  box: number
  radius: number
  on: boolean
  pressed: () => boolean
  swell: number
  color?: string
  drawMark: (
    ctx: CanvasRenderingContext2D,
    progress: number,
    cx: number,
    cy: number,
    box: number,
    tokens: GlassTokens
  ) => void
}

/**
 * Shared by GlassCheckbox and GlassRadioItem: draws a recessed well, accent
 * fill, and mark beneath a WebGL2 refracting glass cap.
 */
export function useGlassCap({
  box,
  radius,
  on,
  pressed,
  swell,
  color,
  drawMark,
}: UseGlassCapOptions): { canvas: ReactNode; ready: boolean } {
  const unit = box / GLASS_CAP_BOX
  const sim = useRef({
    fill: { x: on ? 1 : 0, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
  })
  const size = {
    width: (GLASS_CAP_BOX + MARGIN.x * 2) * unit,
    height: (GLASS_CAP_BOX + MARGIN.top + MARGIN.bottom) * unit,
  }

  const { canvasRef, ready } = useGlassCanvas({
    ...size,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      if (reduced) {
        s.fill = { x: on ? 1 : 0, v: 0 }
        s.press = { x: pressed() ? 1 : 0, v: 0 }
        return false
      }
      const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt)
      const b = stepSpring(
        s.press,
        pressed() ? 1 : 0,
        PRESS.omega,
        PRESS.zeta,
        dt
      )
      return a || b
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      const x = MARGIN.x * unit
      const y = MARGIN.top * unit
      const r = (radius / GLASS_CAP_BOX) * box

      roundRect(bg, x, y, box, box, r)
      bg.fillStyle = tokens.well
      bg.fill()

      const p = saturate(s.fill.x)
      if (p > 0) {
        bg.save()
        bg.globalAlpha = p
        roundRect(bg, x, y, box, box, r)
        bg.fillStyle = color ?? tokens.accent
        bg.fill()
        bg.restore()
        drawMark(bg, p, x + box / 2, y + box / 2, box, tokens)
      }

      const scaled = scaleOptics(
        sliderOptics,
        (GLASS_CAP_BOX * CAP * swell) / 120
      )
      const optics = {
        ...scaled,
        restRefraction: scaled.refraction * REST_BEND,
        cornerRadius: radius * CAP * swell,
      }
      const lens = pressedLens(
        s.press.x,
        { w: GLASS_CAP_BOX * CAP, h: GLASS_CAP_BOX * CAP },
        { w: GLASS_CAP_BOX * CAP * swell, h: GLASS_CAP_BOX * CAP * swell },
        0,
        optics
      )
      lens.radius = radius * (lens.hy / (GLASS_CAP_BOX / 2))

      return {
        ...lens,
        x: MARGIN.x + GLASS_CAP_BOX / 2,
        y: MARGIN.top + GLASS_CAP_BOX / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
      }
    },
  })

  const canvas: ReactNode = (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: -MARGIN.x * unit, top: -MARGIN.top * unit, ...size }}
    />
  )

  return { canvas, ready }
}
