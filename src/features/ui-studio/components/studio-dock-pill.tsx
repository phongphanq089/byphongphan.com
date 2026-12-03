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
      ? "border-border bg-muted px-3 text-[#161618] shadow-xs dark:border-white/[0.12] dark:bg-[#29292C] dark:text-[#F3F3F4]"
      : "min-w-9 border-border/60 bg-muted/70 px-2.5 text-muted-foreground hover:bg-muted hover:text-foreground dark:border-white/[0.06] dark:bg-[#202023] dark:hover:bg-[#262629]",
    className
  )
}

interface DockActionPillProps extends Omit<
  React.ComponentPropsWithoutRef<typeof motion.button>,
  "children"
> {
  icon: React.ReactNode
  label: string
  active?: boolean
  dot?: boolean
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
      {dot ? (
        <span
          aria-hidden="true"
          className="ml-1.5 size-1.5 shrink-0 rounded-full bg-pp-secondary"
        />
      ) : null}
    </motion.button>
  )
}
