import { EyeIcon, RocketIcon } from "lucide-react"
import { useState } from "react"

import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from "@/registry/animated/glass-popover"

const SAMPLES: {
  side: "bottom" | "top"
  size: "sm" | "default" | "lg"
  label: string
}[] = [
  { side: "bottom", size: "sm", label: "Small / Bottom" },
  { side: "bottom", size: "default", label: "Default / Bottom" },
  { side: "top", size: "lg", label: "Large / Top" },
]

function PopoverSample({
  side,
  size,
  label,
}: {
  side: "bottom" | "top"
  size: "sm" | "default" | "lg"
  label: string
}) {
  const [target, setTarget] = useState<string | null>(null)

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
        {label}
      </span>
      <GlassPopover>
        <GlassPopoverTrigger size={size}>
          <RocketIcon aria-hidden="true" />
          Deploy
        </GlassPopoverTrigger>

        <GlassPopoverContent side={side}>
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
      {SAMPLES.map((sample) => (
        <PopoverSample
          key={sample.label}
          side={sample.side}
          size={sample.size}
          label={sample.label}
        />
      ))}
    </div>
  )
}
