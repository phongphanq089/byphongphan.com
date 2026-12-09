import { useState } from "react"

import {
  SidebarToggle,
  type SidebarToggleVariant,
} from "@/registry/animated/sidebar-toggle"

const VARIANTS: Array<{
  variant: SidebarToggleVariant
  label: string
}> = [
  { variant: "skeleton-lines", label: "Skeleton Lines" },
  { variant: "floating-island", label: "Floating Island" },
  { variant: "content-reflow", label: "Content Reflow" },
  { variant: "elastic-sash", label: "Elastic Sash" },
  { variant: "directional-arrow", label: "Directional Arrow" },
]

export function SidebarToggleDemo() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div className="flex w-full max-w-2xl flex-wrap justify-center gap-4 p-4 sm:p-6">
      {VARIANTS.map(({ variant, label }) => (
        <div
          key={variant}
          className="flex min-h-44 w-full flex-col items-center justify-between rounded-2xl border border-border/70 bg-card p-5 transition-colors hover:border-border sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)]"
        >
          <div className="flex flex-1 items-center justify-center">
            <SidebarToggle
              variant={variant}
              size="xl"
              open={isOpen}
              onOpenChange={setIsOpen}
            />
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
