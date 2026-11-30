import { EyeIcon, RocketIcon } from "lucide-react"
import { useState } from "react"

import type { ComponentVariant } from "@/features/component-ui/types"
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
  type GlassPopoverOpening,
} from "@/registry/animated/glass-popover"

function GlassPopoverPreset({
  opening,
  over = "center",
}: {
  opening: GlassPopoverOpening
  over?: "center" | "edge"
}) {
  const [target, setTarget] = useState<string | null>(null)

  return (
    <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-3 p-6">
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
        <span className="font-mono text-xs text-muted-foreground">
          Target: {target}
        </span>
      )}
    </div>
  )
}

export function GlassPopoverMorphCenter() {
  return <GlassPopoverPreset opening="morph" over="center" />
}

export function GlassPopoverMorphEdge() {
  return <GlassPopoverPreset opening="morph" over="edge" />
}

export function GlassPopoverStretch() {
  return <GlassPopoverPreset opening="stretch" />
}

export function GlassPopoverGrow() {
  return <GlassPopoverPreset opening="grow" />
}

export const GLASS_POPOVER_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-popover-morph-center",
    title: "Morph (Center)",
    description:
      "The trigger morphs into a floating glass card centered over the button and returns letter by letter on close.",
    component: GlassPopoverMorphCenter,
  },
  {
    id: "glass-popover-morph-edge",
    title: "Morph (Edge)",
    description:
      "The popover unfolds flush from the trigger edge and settles smoothly over its anchor.",
    component: GlassPopoverMorphEdge,
  },
  {
    id: "glass-popover-stretch",
    title: "Stretch (Spring Neck)",
    description:
      "The popover swells out of its trigger on a stretching liquid-glass neck that thins, snaps, and retracts.",
    component: GlassPopoverStretch,
  },
  {
    id: "glass-popover-grow",
    title: "Grow (Anchor Expansion)",
    description:
      "The anchor's own glass expands directly into the popover card and shrinks back along the same path.",
    component: GlassPopoverGrow,
  },
]
