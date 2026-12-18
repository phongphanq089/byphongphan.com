import { play } from "cuelume"
import * as React from "react"

import { useKeyboardShortcuts } from "@/shared/hooks/use-keyboard-shortcuts"
import { cn } from "@/shared/lib/utils"
import { useTheme } from "@/shared/providers/theme-provider"
import { Kbd } from "@/shared/ui/core/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

export function ThemeContrastIcon({
  isDark = false,
  className,
}: {
  isDark?: boolean
  className?: string
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(
        "pointer-events-none size-4.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
        isDark ? "rotate-180" : "rotate-0",
        className
      )}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18" />
      <path d="M12 9l4.65 -4.65" />
      <path d="M12 14.3l7.37 -7.37" />
      <path d="M12 19.6l8.85 -8.85" />
    </svg>
  )
}

export interface ModeToggleProps {
  className?: string
  enableShortcut?: boolean
  /** Optional custom click handler (e.g. opening EditorialThemeDrawer instead of toggling light/dark). */
  onClick?: () => void
  /** Optional tooltip label override. */
  tooltipLabel?: string
  /** Optional aria-expanded state when controlling a drawer or popover. */
  ariaExpanded?: boolean
  /** Optional aria-controls target ID. */
  ariaControls?: string
}

export function ModeToggle({
  className = "",
  enableShortcut = true,
  onClick,
  tooltipLabel,
  ariaExpanded,
  ariaControls,
}: ModeToggleProps) {
  const { setTheme, isDark, resolvedTheme } = useTheme()
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  const handleToggle = React.useCallback(() => {
    try {
      play("toggle", {
        direction: isDark ? "back" : "forward",
        emphasis: "subtle",
      })
    } catch {
      // Audio cue fallback
    }

    if (onClick) {
      onClick()
      return
    }

    const nextTheme = resolvedTheme === "dark" ? "light" : "dark"
    setTheme(nextTheme, { trigger: buttonRef.current, from: "top" })
  }, [isDark, onClick, resolvedTheme, setTheme])

  useKeyboardShortcuts("d", handleToggle, {
    enabled: enableShortcut,
    enableOnFormTags: false,
    preventDefault: true,
  })

  const accessibleLabel =
    tooltipLabel ??
    (isDark
      ? "Switch to light mode (Press D)"
      : "Switch to dark mode (Press D)")

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={buttonRef}
          type="button"
          onClick={handleToggle}
          aria-expanded={ariaExpanded}
          aria-controls={ariaControls}
          aria-label={accessibleLabel}
          className={cn(
            "group relative flex size-9 shrink-0 items-center justify-center",
            "rounded-lg",
            "bg-muted text-foreground shadow-xs select-none hover:bg-muted/80",
            "transition-all duration-200 ease-out",
            "hover:scale-105 hover:border-foreground/20 active:scale-95",
            "focus-visible:ring-2 focus-visible:ring-ring",
            "focus-visible:ring-offset-1 focus-visible:outline-none",
            className
          )}
        >
          <ThemeContrastIcon isDark={isDark} />
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        sideOffset={6}
        className="flex items-center gap-1.5 text-xs font-medium"
      >
        <span>{tooltipLabel ?? "Toggle Mode"}</span>
        {enableShortcut ? <Kbd>D</Kbd> : null}
      </TooltipContent>
    </Tooltip>
  )
}
