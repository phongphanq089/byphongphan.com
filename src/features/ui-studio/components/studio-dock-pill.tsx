import { AnimatePresence, motion } from "motion/react"
import type React from "react"

import { cn } from "@/shared/lib/utils"

export const DOCK_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.7,
}

export function dockPillClassName(active: boolean, className?: string) {
  return cn(
    "relative flex h-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    active
      ? "border-foreground/25 bg-[var(--p-pill-hover)] px-3 text-foreground shadow-xs"
      : "min-w-9 border-border/60 bg-[var(--p-pill)] px-2.5 text-muted-foreground hover:bg-[var(--p-pill-hover)] hover:text-foreground",
    className
  )
}

export interface DockActionPillProps extends Omit<
  React.ComponentPropsWithoutRef<typeof motion.button>,
  "children"
> {
  icon: React.ReactNode
  label: string
  active?: boolean
  dot?: boolean
  /** Keep the text label visible even when inactive (on `md+` screens by default). */
  alwaysShowLabel?: boolean
}

/**
 * Unified action button for the Studio Bottom Dock matching `StudioHeader`.
 * Animates label reveal with pure width/opacity (no `layout` scaleX text distortion).
 */
export function DockActionPill({
  icon,
  label,
  active = false,
  dot = false,
  alwaysShowLabel = false,
  className,
  ...props
}: DockActionPillProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.035 }}
      whileTap={{ scale: 0.95 }}
      transition={DOCK_SPRING}
      className={dockPillClassName(active, className)}
      {...props}
    >
      <span className="flex shrink-0 items-center justify-center">{icon}</span>
      {alwaysShowLabel && !active ? (
        <span className="hidden pl-1.5 text-xs font-medium whitespace-nowrap md:inline">
          {label}
        </span>
      ) : (
        <AnimatePresence initial={false}>
          {active ? (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <span className="block pl-1.5 text-xs font-semibold whitespace-nowrap">
                {label}
              </span>
            </motion.span>
          ) : null}
        </AnimatePresence>
      )}
      {dot ? (
        <span
          aria-hidden="true"
          className="ml-1.5 size-1.5 shrink-0 rounded-full bg-primary"
        />
      ) : null}
    </motion.button>
  )
}
