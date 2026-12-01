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

export function GlassPopoverDemo() {
  const [target, setTarget] = useState<string | null>(null)

  return (
    <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-3 p-6">
      <GlassPopover opening="morph" from="bottom">
        <GlassPopoverTrigger>
          <RocketIcon aria-hidden="true" />
          Deploy
        </GlassPopoverTrigger>

        <GlassPopoverContent over="center">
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
