import { useState } from "react"

import { TextHoverEffect } from "@/registry/animated/text-hover-effect"
import { cn } from "@/shared/lib/utils"

type PaletteKey = "default" | "neon" | "sunset"

const PALETTES: Record<
  PaletteKey,
  { label: string; text: string; colors?: string[] }
> = {
  default: { label: "Default", text: "PHONG PHAN" },
  neon: {
    label: "Neon",
    text: "CYBERPUNK",
    colors: ["#00f5d4", "#00bbf9", "#7b2cbf", "#f72585"],
  },
  sunset: {
    label: "Sunset",
    text: "SUNSET",
    colors: ["#ffbe0b", "#fb5607", "#ff006e", "#8338ec"],
  },
}

export function TextHoverEffectDemo() {
  const [palette, setPalette] = useState<PaletteKey>("default")
  const [automatic, setAutomatic] = useState(false)

  const current = PALETTES[palette]

  return (
    <div className="flex size-full min-h-[280px] w-full flex-col items-center justify-center gap-6 bg-transparent p-4 sm:p-6">
      <div className="w-full max-w-2xl">
        <TextHoverEffect
          key={`${palette}-${automatic}`}
          text={current.text}
          colors={current.colors}
          automatic={automatic}
          duration={automatic ? 0.8 : undefined}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div
          aria-label="Color palette"
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-xs"
          role="radiogroup"
        >
          {(Object.keys(PALETTES) as PaletteKey[]).map((key) => {
            const active = palette === key
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPalette(key)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {PALETTES[key].label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          aria-pressed={automatic}
          onClick={() => setAutomatic((prev) => !prev)}
          className={cn(
            "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
            automatic
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          Automatic Sweep: {automatic ? "On" : "Off"}
        </button>
      </div>
    </div>
  )
}
