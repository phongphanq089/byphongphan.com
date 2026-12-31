# Glass Checkbox

> WebGL2 SDF liquid glass checkbox built natively on @base-ui/react/checkbox and GlassSurface with indeterminate support.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-checkbox.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-checkbox.tsx
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"
import { useEffect, useId, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { GLASS_SURFACE_CONTROL } from "./glass-presets"
import { GlassSurface } from "./glass-surface"

export type GlassCheckboxSize = "sm" | "md" | "lg"
export type GlassCheckboxShape = "rounded" | "circle"

export type GlassCheckboxProps = {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  theme?: "light" | "dark"
  /** Colour of the box while checked (hex, rgb(), or named colour). */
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
 * Liquid Glass Checkbox built natively on `@base-ui/react/checkbox` and the
 * unified WebGL2 `GlassSurface` engine, with indeterminate support.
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
  className,
}: GlassCheckboxProps) {
  const id = useId()
  const [on, setOn] = useSyncedState(checked ?? defaultChecked, onCheckedChange)
  const box = BOX_SIZES[size]
  const active = on || indeterminate
  const borderRadius = shape === "circle" ? box / 2 : Math.round(box * 0.3)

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
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]",
          "disabled:cursor-not-allowed disabled:opacity-40"
        )}
        style={{ width: box, height: box, borderRadius }}
      >
        <GlassSurface
          {...GLASS_SURFACE_CONTROL}
          intro={false}
          interactive={!disabled}
          elasticity={0}
          width={box}
          height={box}
          borderRadius={borderRadius}
          tint={active ? (color ?? "#007AFF") : "auto"}
          tintOpacity={active ? 0.75 : 0.7}
          frost={8}
          dispersion={0.25}
          shadow={0.35}
          adaptive={!active}
          className={cn(
            "flex items-center justify-center border border-black/15 bg-black/5 transition-colors dark:border-white/20 dark:bg-white/10",
            "data-[glass-ready]:border-transparent data-[glass-ready]:bg-transparent"
          )}
          style={{
            borderRadius,
            backgroundColor: active ? (color ?? "#007AFF") : undefined,
          }}
        >
          {indeterminate ? (
            <MinusIcon className="size-3.5 text-white" strokeWidth={2.5} />
          ) : on ? (
            <CheckIcon className="size-3.5 text-white" strokeWidth={2.5} />
          ) : null}
        </GlassSurface>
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
