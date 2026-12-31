import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { useEffect, useId, useState, type ReactNode } from "react"

import { cn } from "@/shared/lib/utils"

import { GlassLens, GlassSurface } from "./glass-surface"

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
  theme?: "light" | "dark"
  /** Colour of the filled part of the track (hex, rgb(), or named colour). */
  color?: string
  size?: GlassSliderSize
  startIcon?: ReactNode
  endIcon?: ReactNode
  showValue?: boolean
  formatValue?: (value: number) => ReactNode
  /** @deprecated Kept for API compatibility; handled by GlassLens physics. */
  restFrost?: number
  refraction?: number
  dispersion?: number
  /** @deprecated Kept for API compatibility; use `shine` on GlassSurface. */
  rimIntensity?: number
  /** @deprecated Kept for API compatibility. */
  magnification?: number
  /** @deprecated Kept for API compatibility. */
  motionStretch?: number
  /** @deprecated Kept for API compatibility. */
  motionSmoothing?: number
  /** @deprecated Kept for API compatibility. */
  pressSpeed?: number
  /** @deprecated Kept for API compatibility. */
  pressBounce?: number
  getAriaLabel?: SliderPrimitive.Thumb.Props["getAriaLabel"]
  className?: string
}

const TRACK = 32
const REST = { w: 132, h: 68 }
const TRACK_HEIGHTS: Record<GlassSliderSize, number> = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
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
 * Liquid Glass Slider built natively on `@base-ui/react/slider` and the
 * unified WebGL2 `GlassSurface` + `GlassLens` engine.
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
  refraction = 1,
  dispersion = 0.12,
  getAriaLabel,
  className,
}: GlassSliderProps) {
  const labelId = useId()
  const [current, setCurrent] = useSyncedState(
    value ?? defaultValue,
    onValueChange
  )

  const trackH = TRACK_HEIGHTS[size]
  const unit = trackH / TRACK
  const thumbW = Math.round(REST.w * unit)
  const thumbH = Math.round(REST.h * unit)
  const areaH = Math.max(thumbH + 8, 28)
  const fraction =
    max > min ? Math.min(1, Math.max(0, (current - min) / (max - min))) : 0

  const setFraction = (f: number) => {
    const clamped = Math.min(1, Math.max(0, f))
    const raw = min + clamped * (max - min)
    const stepped = Math.round(raw / step) * step
    setCurrent(Math.min(max, Math.max(min, stepped)))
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
            data-slot="glass-slider-track"
            className="relative flex flex-1 cursor-grab touch-none items-center rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]"
            style={{ height: areaH }}
          >
            <GlassSurface
              bare
              intro={false}
              interactive={!disabled}
              width="100%"
              height={trackH}
              borderRadius={trackH / 2}
              refraction={refraction > 4 ? 1 : refraction}
              dispersion={dispersion}
              className="group/glass w-full"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none relative block size-full overflow-hidden rounded-full bg-neutral-300 dark:bg-neutral-700"
              >
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `var(--glass-fill, ${fraction * 100}%)`,
                    backgroundColor: color ?? "#007AFF",
                  }}
                />
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white shadow-md transition-opacity duration-150 group-data-[glass-ready]/glass:opacity-0 dark:border-white/20"
                style={{
                  left: `${fraction * 100}%`,
                  width: thumbW,
                  height: thumbH,
                }}
              />
              <GlassLens
                control="slider"
                value={fraction}
                width={thumbW}
                height={thumbH}
                tint="#ffffff"
                onChange={(v) => {
                  if (!disabled) setFraction(v)
                }}
              />
            </GlassSurface>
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
