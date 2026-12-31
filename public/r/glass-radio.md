# Glass Radio

> WebGL2 SDF liquid glass radio group built natively on @base-ui/react/radio-group and @base-ui/react/radio on GlassSurface.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-radio.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-radio.tsx
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

import { GLASS_SURFACE_CONTROL } from "./glass-presets"
import { GlassSurface } from "./glass-surface"

export type GlassRadioSize = "sm" | "md" | "lg"

type GlassRadioGroupContextValue = {
  value: unknown
  size: GlassRadioSize
  color?: string
  swell: number
  theme?: "light" | "dark"
}

const GlassRadioGroupContext =
  createContext<GlassRadioGroupContextValue | null>(null)

export type GlassRadioGroupProps = Omit<
  RadioGroupPrimitive.Props,
  "className"
> & {
  orientation?: "vertical" | "horizontal"
  size?: GlassRadioSize
  /** Colour of the selected radio dot/ring (hex, rgb(), or named colour). */
  color?: string
  /** Lens swell while pressed. @default 1.18 */
  swell?: number
  theme?: "light" | "dark"
  className?: string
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
 * Liquid Glass Radio Group built natively on `@base-ui/react/radio-group`.
 */
export function GlassRadioGroup({
  value,
  defaultValue,
  onValueChange,
  orientation = "vertical",
  size = "md",
  color,
  swell = 1.18,
  theme,
  className,
  children,
  ...props
}: GlassRadioGroupProps) {
  const [current, setCurrent] = useSyncedState<unknown>(
    value ?? defaultValue,
    onValueChange
      ? (next) => onValueChange(next, undefined as never)
      : undefined
  )

  return (
    <GlassRadioGroupContext.Provider
      value={{ value: current, size, color, swell, theme }}
    >
      <RadioGroupPrimitive
        data-slot="glass-radio-group"
        data-theme={theme}
        value={current}
        onValueChange={(next) => setCurrent(next)}
        className={cn(
          "flex",
          orientation === "horizontal"
            ? "flex-row flex-wrap items-center gap-5"
            : "flex-col gap-3",
          className
        )}
        {...props}
      >
        {children}
      </RadioGroupPrimitive>
    </GlassRadioGroupContext.Provider>
  )
}

export type GlassRadioItemProps = Omit<
  RadioPrimitive.Root.Props,
  "className"
> & {
  label?: ReactNode
  description?: ReactNode
  size?: GlassRadioSize
  color?: string
  swell?: number
  className?: string
}

const BOX_SIZES: Record<GlassRadioSize, number> = {
  sm: 18,
  md: 22,
  lg: 28,
}

/**
 * Liquid Glass Radio Item built natively on `@base-ui/react/radio` and the
 * unified WebGL2 `GlassSurface` engine.
 */
export function GlassRadioItem({
  value,
  label,
  description,
  size: sizeProp,
  color: colorProp,
  disabled = false,
  className,
  ...props
}: GlassRadioItemProps) {
  const id = useId()
  const group = useContext(GlassRadioGroupContext)
  const size = sizeProp ?? group?.size ?? "md"
  const color = colorProp ?? group?.color
  const box = BOX_SIZES[size]
  const isSelected = group ? group.value === value : false

  return (
    <div
      data-slot="glass-radio-item"
      className={cn("inline-flex items-start gap-3", className)}
    >
      <RadioPrimitive.Root
        id={id}
        value={value}
        disabled={disabled}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]",
          "disabled:cursor-not-allowed disabled:opacity-40"
        )}
        style={{ width: box, height: box }}
        {...props}
      >
        <GlassSurface
          {...GLASS_SURFACE_CONTROL}
          intro={false}
          interactive={!disabled}
          elasticity={0}
          width={box}
          height={box}
          borderRadius={box / 2}
          tint={isSelected ? (color ?? "#007AFF") : "auto"}
          tintOpacity={isSelected ? 0.75 : 0.7}
          frost={8}
          dispersion={0.25}
          shadow={0.35}
          adaptive={!isSelected}
          className={cn(
            "flex items-center justify-center rounded-full border border-black/15 bg-black/5 transition-colors dark:border-white/20 dark:bg-white/10",
            "data-[glass-ready]:border-transparent data-[glass-ready]:bg-transparent"
          )}
          style={{
            backgroundColor: isSelected ? (color ?? "#007AFF") : undefined,
          }}
        >
          {isSelected && (
            <span
              className="rounded-full bg-white shadow-xs"
              style={{
                width: Math.round(box * 0.38),
                height: Math.round(box * 0.38),
              }}
            />
          )}
        </GlassSurface>
      </RadioPrimitive.Root>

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

export { RadioGroupPrimitive, RadioPrimitive }
export default GlassRadioGroup

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import { useState } from "react"

import { GlassRadioGroup, GlassRadioItem } from "@/components/glass-radio"
```

```tsx
export function PlanPicker() {
  const [plan, setPlan] = useState("pro")

  return (
    <GlassRadioGroup
      value={plan}
      onValueChange={(next) => setPlan(String(next))}
    >
      <GlassRadioItem value="starter" label="Starter" />
      <GlassRadioItem value="pro" label="Pro Studio" />
    </GlassRadioGroup>
  )
}
```

---

## Features

- **Native `@base-ui/react/radio-group` & `radio`**: Full roving tabindex arrow-key navigation, form submission, and ARIA semantics.
- **Shared `useGlassCap` Renderer**: Refracting glass cap over a recessed circular well with spring-scaled inner indicator dot.
- **Vertical & Horizontal Layouts**: Switch effortlessly with `orientation="vertical" | "horizontal"`.

---

## API Reference

### GlassRadioGroup

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `unknown` | `undefined` | Controlled selected value. |
| `defaultValue` | `unknown` | `undefined` | Initial uncontrolled value. |
| `onValueChange` | `(value: unknown) => void` | `undefined` | Callback fired when selection changes. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Group layout direction. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Radio cap size (`18px`, `22px`, `28px`). |
| `color` | `string` | `undefined` | Selected accent color (hex, `rgb()`, or named color). |
| `swell` | `number` | `1.18` | Glass cap press swell multiplier. |
