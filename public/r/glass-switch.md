# Glass Switch

> WebGL2 SDF liquid glass switch built natively on @base-ui/react/switch with a refracting GlassLens knob.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-switch.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-switch.tsx
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { GlassLens, GlassSurface } from "./glass-surface"

export type GlassSwitchSize = "sm" | "md" | "lg"

export type GlassSwitchProps = {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  theme?: "light" | "dark"
  /** Colour of the track while on (hex, rgb(), or named colour). */
  color?: string
  size?: GlassSwitchSize
  labelSide?: "left" | "right"
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  /** @deprecated Kept for API compatibility; handled by GlassLens physics. */
  lensScale?: number
  refraction?: number
  /** @deprecated Kept for API compatibility; handled by GlassLens physics. */
  knobBounce?: number
  className?: string
}

const TRACK = { w: 137, h: 60 }
const KNOB = { w: 81, h: 51 }
const PAD = (TRACK.h - KNOB.h) / 2
const HEIGHTS: Record<GlassSwitchSize, number> = {
  sm: 22,
  md: 28,
  lg: 36,
}

function useSyncedState<T>(value: T, onChange?: (value: T) => void) {
  const [state, setState] = useState(value)
  useEffect(() => setState(value), [value])
  const update = (next: T) => {
    setState(next)
    onChange?.(next)
  }
  return [state, update] as const
}

/**
 * Liquid Glass Switch built natively on `@base-ui/react/switch` and the
 * unified WebGL2 `GlassSurface` + `GlassLens` engine.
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
  refraction = 1,
  className,
}: GlassSwitchProps) {
  const id = useId()
  const [on, setOn] = useSyncedState(checked ?? defaultChecked, onCheckedChange)
  const pointerOnGlassRef = useRef(false)

  const unit = HEIGHTS[size] / TRACK.h
  const w = Math.round(TRACK.w * unit)
  const h = HEIGHTS[size]
  const knobW = Math.round(KNOB.w * unit)
  const knobH = Math.round(KNOB.h * unit)
  const pad = Math.round(PAD * unit)

  const control = (
    <SwitchPrimitive.Root
      id={id}
      data-slot="glass-switch"
      checked={on}
      onCheckedChange={(next, details) => {
        if (pointerOnGlassRef.current) {
          pointerOnGlassRef.current = false
          details.cancel()
          return
        }
        setOn(next)
      }}
      onPointerDown={() => {
        if (!disabled) pointerOnGlassRef.current = true
      }}
      onKeyDown={() => {
        pointerOnGlassRef.current = false
      }}
      disabled={disabled}
      required={required}
      name={name}
      value={value}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer touch-none items-center rounded-full outline-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]",
        "disabled:cursor-not-allowed disabled:opacity-40"
      )}
      style={{ width: w, height: h }}
    >
      <GlassSurface
        bare
        intro={false}
        interactive={!disabled}
        width={w}
        height={h}
        borderRadius={h / 2}
        refraction={refraction > 4 ? 1 : refraction}
        className="group/glass size-full"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-neutral-300 transition-colors duration-200 dark:bg-neutral-700"
          style={{
            backgroundColor: on ? (color ?? "#34C759") : undefined,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 rounded-full bg-white shadow-sm transition-[transform,opacity] duration-200 group-data-[glass-ready]/glass:opacity-0"
          style={{
            width: knobW,
            height: knobH,
            transform: `translateX(${on ? w - knobW - pad : pad}px)`,
          }}
        />
        <GlassLens
          control="switch"
          value={on ? 1 : 0}
          width={knobW}
          height={knobH}
          inset={pad}
          tint="#ffffff"
          onChange={(v) => {
            if (!disabled) setOn(v >= 0.5)
          }}
        />
      </GlassSurface>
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
        onClick={() => {
          pointerOnGlassRef.current = false
        }}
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
