import React from "react"

import { cn } from "@/shared/lib/utils"

export interface AboutHeroHeadlineProps {
  className?: string
  role?: string
}

/**
 * Architectural Identity Meta
 *
 * Frames the discipline directly above the editorial bio story.
 */
export function AboutHeroHeadline({
  className,
  role = "Frontend Engineer · Fullstack Capable",
}: AboutHeroHeadlineProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted-foreground select-none",
        className
      )}
    >
      <span className="font-semibold tracking-wider text-foreground/90 uppercase">
        {role}
      </span>
    </div>
  )
}
