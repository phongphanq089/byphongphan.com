# Glass Checkbox

> WebGL2 SDF liquid glass checkbox built natively on @base-ui/react/checkbox with a refracting glass cap, animated stroke check, indeterminate state, and CSS fallback.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-checkbox.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react three lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-checkbox.tsx
"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"
import { useId, useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import {
  GLASS_CAP_BOX,
  useGlassCap,
} from "./liquid-glass/controls/glass/use-glass-cap"
import {
  focusRing,
  useSyncedState,
  type Theme,
} from "./liquid-glass/controls/shared"

export type GlassCheckboxSize = "sm" | "md" | "lg"
export type GlassCheckboxShape = "rounded" | "circle"

export type GlassCheckboxProps = {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  theme?: Theme
  /** Colour of the box while checked (hex, rgb(), or named colour — not a CSS variable). */
  color?: string
  shape?: GlassCheckboxShape
  size?: GlassCheckboxSize
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  /** Lens swell while pressed. @default 1.18 */
  swell?: number
  className?: string
}

const BOX_SIZES: Record<GlassCheckboxSize, number> = {
  sm: 18,
  md: 22,
  lg: 28,
}

/**
 * Liquid Glass Checkbox built natively on `@base-ui/react/checkbox` and the
 * Three.js WebGL2 glass-cap renderer, with indeterminate support and CSS fallback.
 */
export function GlassCheckbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  onCheckedChange,
  label,
  description,
  theme,
  color,
  shape = "rounded",
  size = "md",
  disabled = false,
  required = false,
  name,
  value,
  swell = 1.18,
  className,
}: GlassCheckboxProps) {
  const id = useId()
  const [on, setOn] = useSyncedState(checked ?? defaultChecked, onCheckedChange)
  const box = BOX_SIZES[size]
  const pressedRef = useRef(false)
  const active = on || indeterminate

  const { canvas, ready } = useGlassCap({
    box,
    radius: shape === "circle" ? GLASS_CAP_BOX / 2 : 30,
    on: active,
    pressed: () => pressedRef.current,
    swell,
    color,
    drawMark(ctx, progress, cx, cy, b) {
      ctx.save()
      ctx.strokeStyle = "#ffffff"
      ctx.lineWidth = b * 0.13
      ctx.lineCap = "round"
      ctx.lineJoin = "round"

      if (indeterminate) {
        const half = b * 0.24 * progress
        ctx.beginPath()
        ctx.moveTo(cx - half, cy)
        ctx.lineTo(cx + half, cy)
        ctx.stroke()
        ctx.restore()
        return
      }

      const pts = [
        [-0.27, 0.02],
        [-0.08, 0.2],
        [0.29, -0.2],
      ].map(([px, py]) => [cx + px * b, cy + py * b])
      const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
      const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
      ctx.setLineDash([l1 + l2, l1 + l2])
      ctx.lineDashOffset = (l1 + l2) * (1 - progress)
      ctx.beginPath()
      ctx.moveTo(pts[0][0], pts[0][1])
      ctx.lineTo(pts[1][0], pts[1][1])
      ctx.lineTo(pts[2][0], pts[2][1])
      ctx.stroke()
      ctx.restore()
    },
  })

  const borderRadius = shape === "circle" ? box / 2 : box * 0.3

  return (
    <div
      data-slot="glass-checkbox"
      data-theme={theme}
      className={cn("inline-flex items-start gap-3", className)}
    >
      <CheckboxPrimitive.Root
        id={id}
        checked={on}
        indeterminate={indeterminate}
        onCheckedChange={(next) => setOn(next === true)}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        onPointerDown={() => {
          pressedRef.current = true
        }}
        onPointerUp={() => {
          pressedRef.current = false
        }}
        onPointerLeave={() => {
          pressedRef.current = false
        }}
        onPointerCancel={() => {
          pressedRef.current = false
        }}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-40",
          focusRing
        )}
        style={{ width: box, height: box, borderRadius }}
      >
        {!ready && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center border border-black/15 bg-black/5 transition-colors dark:border-white/20 dark:bg-white/10"
            style={{
              borderRadius,
              backgroundColor: active ? (color ?? "#3291FF") : undefined,
            }}
          >
            {indeterminate ? (
              <MinusIcon className="size-3.5 text-white" strokeWidth={2.5} />
            ) : on ? (
              <CheckIcon className="size-3.5 text-white" strokeWidth={2.5} />
            ) : null}
          </span>
        )}
        {canvas}
      </CheckboxPrimitive.Root>

      {(label || description) && (
        <label
          htmlFor={id}
          className={cn(
            "relative flex cursor-pointer flex-col justify-center select-none",
            disabled && "cursor-not-allowed opacity-50"
          )}
          style={{ minHeight: box }}
        >
          {label && (
            <span className="text-[13px] leading-5 font-medium text-neutral-900 dark:text-white">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[12px] text-neutral-500">{description}</span>
          )}
        </label>
      )}
    </div>
  )
}

export { CheckboxPrimitive }
export default GlassCheckbox

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import { useState } from "react"

import { GlassCheckbox } from "@/components/glass-checkbox"
```

```tsx
export function DeviceTrust() {
  const [checked, setChecked] = useState(true)

  return (
    <GlassCheckbox
      checked={checked}
      onCheckedChange={setChecked}
      label="Remember this device"
      description="Keep your session active for 30 days."
    />
  )
}
```

---

## Features

- **Native `@base-ui/react/checkbox` Accessibility**: Full keyboard, form `name`/`value`, `required`, and `indeterminate` support.
- **Refracting Glass Cap**: An overhanging WebGL2 glass lens sits over a recessed well and swells smoothly on pointer press.
- **Animated Check & Indeterminate Marks**: The check stroke and indeterminate dash animate in sync with the spring fill.
- **CSS Fallback**: Renders a crisp CSS checkbox before Three.js hydrates or when WebGL2 is unavailable.

---

## API Reference

### GlassCheckbox

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `checked` | `boolean` | `undefined` | Controlled checked state. |
| `defaultChecked` | `boolean` | `false` | Initial uncontrolled checked state. |
| `indeterminate` | `boolean` | `false` | Renders the mixed indeterminate state. |
| `onCheckedChange` | `(checked: boolean) => void` | `undefined` | Callback fired when checked state changes. |
| `shape` | `"rounded" \| "circle"` | `"rounded"` | Box corner geometry. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Box size (`18px`, `22px`, `28px`). |
| `color` | `string` | `undefined` | Checked fill color (hex, `rgb()`, or named color). |
| `swell` | `number` | `1.18` | Glass cap press swell multiplier. |
