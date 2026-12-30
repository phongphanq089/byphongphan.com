import { CaretDownIcon } from "@phosphor-icons/react"
import { play } from "cuelume"
import { useState } from "react"

import {
  EDITORIAL_THEMES,
  type EditorialTheme,
} from "@/shared/config/editorial-themes"
import { cn } from "@/shared/lib/utils"
import { useTheme } from "@/shared/providers/theme-provider"
import { Popover, PopoverPopup, PopoverTrigger } from "@/shared/ui/core/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { ModeToggle } from "@/shared/ui/system/mode-toggle"

function themeSwatchStyle(theme: EditorialTheme): React.CSSProperties {
  return {
    background: `linear-gradient(135deg, ${theme.fg} 0%, ${theme.bg} 85%)`,
  }
}

export interface EditorialThemePopoverProps {
  size?: "default" | "sm"
  className?: string
}

/**
 * Compact palette swatch trigger + 4-column popover picker for editorial themes.
 * Intended to sit alongside a standalone `ModeToggle` (light/dark toggle).
 */
export function EditorialThemePopover({
  size = "default",
  className,
}: EditorialThemePopoverProps) {
  const { editorialPalette, setEditorialPalette } = useTheme()
  const [open, setOpen] = useState(false)

  const currentTheme =
    EDITORIAL_THEMES.find((t) => t.id === editorialPalette) ??
    EDITORIAL_THEMES[0]

  const isSm = size === "sm"

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-label={`Select theme palette (current: ${currentTheme.name})`}
                onClick={() => play("tap", { emphasis: "subtle" })}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-card text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  isSm ? "h-7 px-2" : "h-9 px-2.5",
                  open && "bg-muted text-foreground",
                  className
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "aspect-square shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgba(128,128,128,0.28)]",
                    isSm ? "size-3.5" : "size-4.5"
                  )}
                  style={themeSwatchStyle(currentTheme)}
                />
                <CaretDownIcon
                  size={isSm ? 10 : 12}
                  weight="bold"
                  aria-hidden="true"
                  className={cn(
                    "shrink-0 transition-transform duration-200",
                    open && "rotate-180"
                  )}
                />
              </button>
            }
          />
        </TooltipTrigger>
        {!open ? (
          <TooltipContent side="bottom" sideOffset={6} className="text-[11px]">
            Theme
          </TooltipContent>
        ) : null}
      </Tooltip>

      <PopoverPopup
        side="bottom"
        align="end"
        sideOffset={10}
        className="w-[312px] rounded-xl border border-border/80 bg-card p-3.5 shadow-xl"
      >
        <div
          role="group"
          aria-label="Editorial themes"
          className="grid grid-cols-4 gap-x-2 gap-y-3.5"
        >
          {EDITORIAL_THEMES.map((theme) => {
            const selected = theme.id === editorialPalette
            return (
              <button
                key={theme.id}
                type="button"
                aria-label={`Select ${theme.name} theme`}
                aria-pressed={selected}
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  setEditorialPalette(theme.id)
                }}
                className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-md py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "aspect-square size-10 shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgba(128,128,128,0.24)] transition-transform duration-150 group-hover:scale-105",
                    selected &&
                      "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                  )}
                  style={themeSwatchStyle(theme)}
                />
                <span
                  className={cn(
                    "text-[11px] leading-none whitespace-nowrap capitalize transition-colors",
                    selected
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {theme.name}
                </span>
              </button>
            )
          })}
        </div>
      </PopoverPopup>
    </Popover>
  )
}

export interface EditorialThemeControlProps {
  size?: "default" | "sm"
  className?: string
}

/**
 * Unified theme pill shared across `SiteHeader` and `StudioHeader`:
 * `[ ModeToggle (dark/light) | Palette Swatch Popover ▾ ]`.
 */
export function EditorialThemeControl({
  size = "default",
  className,
}: EditorialThemeControlProps) {
  const isSm = size === "sm"

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center bg-card",
        isSm ? "h-7 rounded-md" : "h-9 rounded-lg",
        className
      )}
    >
      <ModeToggle
        className={cn(
          "border-0 bg-transparent text-muted-foreground shadow-none transition-colors hover:scale-100 hover:bg-muted hover:text-foreground active:scale-95",
          isSm
            ? "size-7 rounded-l-md rounded-r-none [&_svg]:size-3.5"
            : "size-9 rounded-l-lg rounded-r-none [&_svg]:size-[17px]"
        )}
      />
      <span
        aria-hidden="true"
        className={cn("w-px shrink-0 bg-border/70", isSm ? "h-3.5" : "h-4")}
      />
      <EditorialThemePopover
        size={size}
        className={cn(
          "bg-transparent",
          isSm
            ? "h-7 rounded-l-none rounded-r-md px-2"
            : "h-9 rounded-l-none rounded-r-lg px-2.5"
        )}
      />
    </div>
  )
}
