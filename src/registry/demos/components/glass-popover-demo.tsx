import { EyeIcon, RocketIcon } from "lucide-react"
import { useState } from "react"

import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
  type GlassPopoverOpening,
} from "@/registry/animated/glass-popover"

const PRESETS: {
  opening: GlassPopoverOpening
  over?: "center" | "edge"
  label: string
}[] = [
  { opening: "morph", over: "center", label: "Morph (Center)" },
  { opening: "morph", over: "edge", label: "Morph (Edge)" },
  { opening: "stretch", label: "Stretch" },
  { opening: "grow", label: "Grow" },
]

function PopoverSample({
  opening,
  over = "center",
  label,
}: {
  opening: GlassPopoverOpening
  over?: "center" | "edge"
  label: string
}) {
  const [target, setTarget] = useState<string | null>(null)

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
        {label}
      </span>
      <GlassPopover opening={opening} from="bottom">
        <GlassPopoverTrigger>
          <RocketIcon aria-hidden="true" />
          Deploy
        </GlassPopoverTrigger>

        <GlassPopoverContent over={over}>
          <GlassPopoverTitle>Deploy Build</GlassPopoverTitle>
          <GlassPopoverDescription>
            Choose a target environment for release v2.4.
          </GlassPopoverDescription>

          <div className="flex flex-col gap-2 pt-1">
            <GlassPopoverClose
              variant="quiet"
              onClick={() => setTarget("Staging preview")}
            >
              <EyeIcon aria-hidden="true" />
              Stage to Preview
            </GlassPopoverClose>
            <GlassPopoverClose
              variant="solid"
              onClick={() => setTarget("Production")}
            >
              Ship to Production
            </GlassPopoverClose>
          </div>
        </GlassPopoverContent>
      </GlassPopover>

      {target && (
        <span className="font-mono text-[11px] text-muted-foreground">
          {target}
        </span>
      )}
    </div>
  )
}

export function GlassPopoverDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-8 p-6">
      {PRESETS.map((preset) => (
        <PopoverSample
          key={preset.label}
          opening={preset.opening}
          over={preset.over}
          label={preset.label}
        />
      ))}
    </div>
  )
}
