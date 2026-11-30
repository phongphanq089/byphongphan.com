# Glass Switch

> WebGL2 SDF liquid glass switch built natively on @base-ui/react/switch where the pill knob swells into a refracting glass lens as it slides across the track.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-switch.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react three
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-switch.tsx
"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { useId, useRef, type PointerEvent, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { drawTrack, scaleOptics } from "./liquid-glass/controls/glass/draw"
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
  focusRing,
  useSyncedState,
  type Theme,
} from "./liquid-glass/controls/shared"

export type GlassSwitchSize = "sm" | "md" | "lg"

export type GlassSwitchProps = {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  theme?: Theme
  /** Colour of the track while on (hex, rgb(), or named colour — not a CSS variable). */
  color?: string
  size?: GlassSwitchSize
  labelSide?: "left" | "right"
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  /** Pressed lens size relative to the resting knob. @default 1.55 */
  lensScale?: number
  refraction?: number
  knobBounce?: number
  className?: string
}

const TRACK = { w: 137, h: 60 }
const KNOB = { w: 81, h: 51 }
const PAD = (TRACK.h - KNOB.h) / 2
const MARGIN = { x: 60, top: 50, bottom: 130 }
const HEIGHTS: Record<GlassSwitchSize, number> = {
  sm: 22,
  md: 28,
  lg: 36,
}

/**
 * Liquid Glass Switch built natively on `@base-ui/react/switch` and the
 * Three.js WebGL2 SDF lens canvas. The resting white pill knob swells into a
 * clear refracting glass lens as it slides across the track, with CSS fallback.
 */
export function GlassSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  description,
  theme,
  color,
  size = "md",
  labelSide = "right",
  disabled = false,
  required = false,
  name,
  value,
  lensScale = 1.55,
  refraction = 26,
  knobBounce = 0.3,
  className,
}: GlassSwitchProps) {
  const id = useId()
  const [on, setOn] = useSyncedState(checked ?? defaultChecked, onCheckedChange)
  const unit = HEIGHTS[size] / TRACK.h
  const w = TRACK.w * unit
  const h = TRACK.h * unit
  const travel = TRACK.w - KNOB.w - PAD * 2

  const sim = useRef({
    pos: { x: on ? 1 : 0, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    pressed: false,
    dragPos: null as number | null,
  })
  const drag = useRef<{
    startX: number
    startPos: number
    moved: boolean
  } | null>(null)
  const pointerToggled = useRef(false)

  const { canvasRef, ready } = useGlassCanvas({
    width: (TRACK.w + MARGIN.x * 2) * unit,
    height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      const target = s.dragPos ?? (on ? 1 : 0)
      if (reduced) {
        s.pos = { x: target, v: 0 }
        s.press = { x: s.pressed ? 1 : 0, v: 0 }
        return false
      }
      const travelling =
        s.dragPos === null && Math.abs(s.pos.x - target) > 0.08
      const a =
        s.dragPos !== null
          ? stepSpring(s.pos, target, 40, 1, dt)
          : stepSpring(s.pos, target, 15, 1 - knobBounce, dt)
      const b = stepSpring(
        s.press,
        s.pressed || travelling ? 1 : 0,
        PRESS.omega,
        PRESS.zeta,
        dt
      )
      return a || b
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: (MARGIN.top + TRACK.h / 2) * unit,
        length: w,
        height: h,
        fillEnd: (MARGIN.x + TRACK.w) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
        fillOpacity: saturate(s.pos.x),
      })
      const k = (KNOB.h * lensScale) / 120
      const optics = {
        ...scaleOptics(sliderOptics, k),
        refraction,
        cornerRadius: 999,
      }
      const lens = pressedLens(
        s.press.x,
        KNOB,
        { w: KNOB.w * lensScale, h: KNOB.h * lensScale },
        1,
        optics
      )
      return {
        ...lens,
        x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
        y: MARGIN.top + TRACK.h / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      }
    },
  })

  const localX = (e: PointerEvent<HTMLElement>) =>
    e.clientX - e.currentTarget.getBoundingClientRect().left

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (disabled || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    sim.current.pressed = true
    drag.current = { startX: localX(e), startPos: on ? 1 : 0, moved: false }
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    const dx = localX(e) - d.startX
    if (!d.moved && Math.abs(dx) < 3) return
    d.moved = true
    sim.current.dragPos = saturate(d.startPos + dx / (travel * unit))
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    const s = sim.current
    s.pressed = false
    if (!d) return
    const next = d.moved ? (s.dragPos ?? 0) > 0.5 : !on
    s.dragPos = null
    pointerToggled.current = true
    setOn(next)
  }

  const control = (
    <SwitchPrimitive.Root
      id={id}
      data-slot="glass-switch"
      checked={on}
      onCheckedChange={(next, details) => {
        if (!pointerToggled.current) {
          setOn(next)
          return
        }
        pointerToggled.current = false
        details.cancel()
      }}
      disabled={disabled}
      required={required}
      name={name}
      value={value}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer touch-none items-center rounded-full disabled:cursor-not-allowed disabled:opacity-40",
        focusRing
      )}
      style={{ width: w, height: h }}
    >
      {!ready && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-neutral-300 transition-colors duration-200 dark:bg-neutral-700"
          style={{
            backgroundColor: on ? (color ?? "#3291FF") : undefined,
          }}
        >
          <span
            className="block rounded-full bg-white shadow-sm transition-transform duration-200"
            style={{
              width: KNOB.w * unit,
              height: KNOB.h * unit,
              marginTop: PAD * unit,
              marginLeft: PAD * unit,
              transform: on
                ? `translateX(${travel * unit}px)`
                : "translateX(0px)",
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
          top: -MARGIN.top * unit,
          width: (TRACK.w + MARGIN.x * 2) * unit,
          height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
        }}
      />
    </SwitchPrimitive.Root>
  )

  if (!label && !description) {
    return (
      <span data-theme={theme} className={cn("inline-flex", className)}>
        {control}
      </span>
    )
  }

  return (
    <div
      data-slot="glass-switch-field"
      data-theme={theme}
      className={cn(
        "inline-flex items-center gap-3",
        labelSide === "left" && "flex-row-reverse",
        className
      )}
    >
      {control}
      <label
        htmlFor={id}
        className={cn(
          "relative flex cursor-pointer flex-col select-none",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        {label && (
          <span className="text-[13px] font-medium text-neutral-900 dark:text-white">
            {label}
          </span>
        )}
        {description && (
          <span className="text-[12px] text-neutral-500">{description}</span>
        )}
      </label>
    </div>
  )
}

export { SwitchPrimitive }
export default GlassSwitch

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import { useState } from "react"

import { GlassSwitch } from "@/components/glass-switch"
```

```tsx
export function NotificationSwitch() {
  const [enabled, setEnabled] = useState(true)

  return (
    <GlassSwitch
      checked={enabled}
      onCheckedChange={setEnabled}
      label="Push notifications"
      description="Receive instant build and deploy alerts."
    />
  )
}
```

---

## Features

- **Native `@base-ui/react/switch` Accessibility**: Full keyboard Space/Enter toggling, ARIA switch role, form `name`/`value`, and label association.
- **Drag & Tap Physics**: Tap to toggle with spring bounce, or drag the pill knob directly across the track while it swells into a clear refracting lens.
- **CSS Fallback**: Renders a smooth CSS switch before Three.js hydrates or when WebGL2 is unavailable.

---

## API Reference

### GlassSwitch

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `checked` | `boolean` | `undefined` | Controlled checked state. |
| `defaultChecked` | `boolean` | `false` | Initial uncontrolled checked state. |
| `onCheckedChange` | `(checked: boolean) => void` | `undefined` | Callback fired when state changes. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Switch track height (`22px`, `28px`, `36px`). |
| `labelSide` | `"left" \| "right"` | `"right"` | Placement of label relative to the switch. |
| `color` | `string` | `undefined` | Active track fill color (hex, `rgb()`, or named color). |
| `lensScale` | `number` | `1.55` | Pressed lens scale relative to resting knob. |
