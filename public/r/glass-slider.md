# Glass Slider

> WebGL2 SDF liquid glass slider built natively on @base-ui/react/slider where the resting pill morphs into a refracting glass lens with velocity-driven squash and stretch.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-slider.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react three lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-slider.tsx
"use client"

import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { useId, useRef, type PointerEvent, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { drawTrack } from "./liquid-glass/controls/glass/draw"
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
  type Spring,
} from "./liquid-glass/controls/glass/physics"
import { useGlassCanvas } from "./liquid-glass/controls/glass/useGlassCanvas"
import {
  useElementSize,
  useSyncedState,
  type Theme,
} from "./liquid-glass/controls/shared"

export type GlassSliderSize = "sm" | "md" | "lg" | "xl"

export type GlassSliderProps = {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: ReactNode
  name?: string
  disabled?: boolean
  theme?: Theme
  /** Colour of the filled part of the track (hex, rgb(), or named colour — not a CSS variable). */
  color?: string
  size?: GlassSliderSize
  startIcon?: ReactNode
  endIcon?: ReactNode
  showValue?: boolean
  formatValue?: (value: number) => ReactNode
  /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
  restFrost?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
  getAriaLabel?: SliderPrimitive.Thumb.Props["getAriaLabel"]
  className?: string
}

const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
const MARGIN = { x: 80, top: 80, bottom: 220 }
const TRACK_HEIGHTS: Record<GlassSliderSize, number> = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
}

/**
 * Liquid Glass Slider built natively on `@base-ui/react/slider` and a shared
 * Three.js WebGL2 SDF lens canvas. The resting pill morphs into a clear
 * refracting glass lens on press with velocity-driven squash and stretch.
 */
export function GlassSlider({
  value,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  name,
  disabled = false,
  theme,
  color,
  size = "md",
  startIcon,
  endIcon,
  showValue = true,
  formatValue,
  restFrost = 1,
  refraction = 37,
  dispersion = 0.12,
  rimIntensity = 0.55,
  magnification = 0,
  motionStretch = 3,
  motionSmoothing = 30,
  pressSpeed = PRESS.omega,
  pressBounce = 1 - PRESS.zeta,
  getAriaLabel,
  className,
}: GlassSliderProps) {
  const labelId = useId()
  const [current, setCurrent] = useSyncedState(
    value ?? defaultValue,
    onValueChange
  )
  const [areaRef, { width: areaW }] = useElementSize<HTMLDivElement>()

  const unit = TRACK_HEIGHTS[size] / TRACK
  const length = Math.max(areaW / unit, 1)
  const areaH = REST.h * unit + 8
  const fraction = max > min ? saturate((current - min) / (max - min)) : 0

  const sim = useRef({
    value: { x: fraction, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    stretch: 0,
    pressed: false,
  })
  const drag = useRef<{ startX: number; startFraction: number } | null>(null)
  const optics = {
    ...sliderOptics,
    refraction,
    dispersion,
    rimIntensity,
    magnification,
  }

  const glassCenter = () => {
    const s = sim.current
    const lens = pressedLens(s.press.x, REST, LENS, restFrost, optics)
    const pc = saturate(s.press.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    return {
      lens,
      x: Math.min(
        length - inset,
        Math.max(inset, s.value.x * length - PRESS_LEAD * pc)
      ),
    }
  }

  const { canvasRef, ready } = useGlassCanvas({
    width: areaW + MARGIN.x * 2 * unit,
    height: (MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      const pressTarget = s.pressed ? 1 : 0
      if (reduced) {
        s.value = { x: fraction, v: 0 }
        s.press = { x: pressTarget, v: 0 }
        s.stretch = 0
        return false
      }
      const moving = stepSpring(
        s.value,
        fraction,
        Math.max(motionSmoothing, 0.01),
        1,
        dt
      )
      const speed = s.value.v * length
      const stretch = Math.max(
        -0.04,
        Math.min(0.04, speed * 3e-5 * motionStretch)
      )
      s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
      const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
      const pressing = stepSpring(
        s.press,
        pressTarget,
        Math.max(pressSpeed, 0.01),
        zeta,
        dt
      )
      return moving || pressing || Math.abs(s.stretch) > 1e-4
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: MARGIN.top * unit,
        length: areaW,
        height: TRACK * unit,
        fillEnd: (MARGIN.x + s.value.x * length) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
      })
      const { lens, x } = glassCenter()
      return {
        ...lens,
        x: MARGIN.x + x,
        y: MARGIN.top,
        stretchX: 1 + Math.abs(s.stretch),
        stretchY: 1 - Math.abs(s.stretch) * 0.45,
        shiftX: s.stretch * -60,
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      }
    },
  })

  const setFraction = (f: number) => {
    const raw = min + saturate(f) * (max - min)
    const stepped = Math.round(raw / step) * step
    setCurrent(Math.min(max, Math.max(min, stepped)))
  }

  const localX = (e: PointerEvent<HTMLDivElement>) =>
    e.clientX - e.currentTarget.getBoundingClientRect().left

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0 || areaW <= 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    sim.current.pressed = true
    const x = localX(e)
    const { lens, x: gx } = glassCenter()
    let start = fraction
    if (Math.abs(x / unit - gx) > lens.hx + 8) {
      start = x / areaW
      setFraction(start)
    }
    drag.current = { startX: x, startFraction: start }
    e.preventDefault()
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || areaW <= 0) return
    setFraction(d.startFraction + (localX(e) - d.startX) / areaW)
  }

  const onPointerUp = () => {
    drag.current = null
    sim.current.pressed = false
  }

  return (
    <div
      data-slot="glass-slider"
      data-theme={theme}
      className={cn("flex w-full max-w-md flex-col gap-2", className)}
    >
      {(label || showValue) && (
        <div className="flex items-center justify-between px-1 text-[13px] font-medium">
          {label ? (
            <span id={labelId} className="text-neutral-900 dark:text-white">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && (
            <span className="text-neutral-500 tabular-nums">
              {formatValue ? formatValue(current) : Math.round(current)}
            </span>
          )}
        </div>
      )}

      <SliderPrimitive.Root
        aria-labelledby={label ? labelId : undefined}
        disabled={disabled}
        max={max}
        min={min}
        name={name}
        onValueChange={(next) => {
          const val = Array.isArray(next) ? next[0] : next
          if (typeof val === "number") setCurrent(val)
        }}
        step={step}
        thumbAlignment="edge"
        value={current}
        className="w-full"
      >
        <SliderPrimitive.Control
          data-slot="glass-slider-control"
          className="flex items-center gap-4 text-neutral-500 data-disabled:pointer-events-none data-disabled:opacity-50"
        >
          {startIcon && (
            <span
              aria-hidden="true"
              className="relative z-10 inline-flex shrink-0 items-center justify-center [&>svg]:size-4"
            >
              {startIcon}
            </span>
          )}

          <SliderPrimitive.Track
            ref={areaRef}
            data-slot="glass-slider-track"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative flex-1 cursor-grab touch-none rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]"
            style={{ height: areaH }}
          >
            {!ready && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
                style={{ height: TRACK_HEIGHTS[size] }}
              >
                <span className="block size-full overflow-hidden rounded-full bg-neutral-300 dark:bg-neutral-700">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${fraction * 100}%`,
                      backgroundColor: color ?? "#3291FF",
                    }}
                  />
                </span>
                <span
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white shadow-md dark:border-white/20"
                  style={{
                    left: `${fraction * 100}%`,
                    width: REST.w * unit,
                    height: REST.h * unit,
                  }}
                />
              </span>
            )}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: -MARGIN.x * unit,
                top: areaH / 2 - MARGIN.top * unit,
                width: areaW + MARGIN.x * 2 * unit,
                height: (MARGIN.top + MARGIN.bottom) * unit,
              }}
            />
            <SliderPrimitive.Thumb
              data-slot="glass-slider-thumb"
              getAriaLabel={getAriaLabel}
              className="pointer-events-none size-px outline-none"
            />
          </SliderPrimitive.Track>

          {endIcon && (
            <span
              aria-hidden="true"
              className="relative z-10 inline-flex shrink-0 items-center justify-center [&>svg]:size-4"
            >
              {endIcon}
            </span>
          )}
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    </div>
  )
}

export function GlassSliderValue({
  className,
  ...props
}: SliderPrimitive.Value.Props) {
  return (
    <SliderPrimitive.Value
      data-slot="glass-slider-value"
      className={cn("flex justify-end text-sm tabular-nums", className)}
      {...props}
    />
  )
}

export { SliderPrimitive }
export default GlassSlider

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import { Volume2Icon, VolumeXIcon } from "lucide-react"
import { useState } from "react"

import { GlassSlider } from "@/components/glass-slider"
```

```tsx
export function VolumeSlider() {
  const [volume, setVolume] = useState(64)

  return (
    <GlassSlider
      label="Volume"
      value={volume}
      onValueChange={setVolume}
      startIcon={<VolumeXIcon />}
      endIcon={<Volume2Icon />}
      formatValue={(v) => `${Math.round(v)}%`}
    />
  )
}
```

---

## Features

- **Native `@base-ui/react/slider` Accessibility**: Preserves keyboard stepping, screen-reader labels, form `name` submission, and focus-visible rings.
- **Resting Pill to Refracting Lens Morph**: At rest (`restFrost={1}`), the thumb is a crisp frosted pill; when pressed, it expands into a clear WebGL2 SDF lens that bends the track beneath it.
- **Velocity-Driven Squash & Stretch**: Dragging quickly stretches the lens horizontally along its motion vector using damped spring physics.
- **Configurable Optics**: Tune `refraction`, `dispersion`, `rimIntensity`, `magnification`, `restFrost`, and custom track `color`.

---

## API Reference

### GlassSlider

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `number` | `undefined` | Controlled slider value. |
| `defaultValue` | `number` | `50` | Initial uncontrolled value. |
| `onValueChange` | `(value: number) => void` | `undefined` | Callback fired when the value changes. |
| `min` | `number` | `0` | Minimum slider value. |
| `max` | `number` | `100` | Maximum slider value. |
| `step` | `number` | `1` | Step increment. |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Track and lens scale preset. |
| `color` | `string` | `undefined` | Filled track accent color (hex, `rgb()`, or named color). |
| `restFrost` | `number` | `1` | Resting frost (`1` = white pill, `0` = clear glass). |
| `refraction` | `number` | `37` | Lens edge refraction strength. |
| `dispersion` | `number` | `0.12` | Chromatic dispersion intensity at the rim. |
