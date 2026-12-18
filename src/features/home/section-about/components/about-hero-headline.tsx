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
        "flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-foreground/85 select-none sm:text-[13px]",
        className
      )}
    >
      <span className="font-semibold tracking-wider uppercase">{role}</span>
    </div>
  )
}
