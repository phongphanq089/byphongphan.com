import {
  HouseIcon,
  MagnifyingGlassIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { play } from "cuelume"
import { motion } from "motion/react"

import { cn } from "@/shared/lib/utils"
import { SidebarToggle } from "@/shared/ui/animation/sidebar-toggle"
import { Kbd } from "@/shared/ui/core/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { ModeToggle } from "@/shared/ui/system/mode-toggle"
import { openCommandMenu } from "@/widgets/command-menu/use-command-menu"
import { GitHubStarButton } from "@/widgets/profile-header"

import type { StudioItem } from "../model/types"
import { useStudioStore } from "../store/studio-store"

interface StudioHeaderProps {
  activeItem: StudioItem | null
  isThemeDrawerOpen: boolean
  onToggleThemeDrawer: () => void
}

const HEADER_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.7,
}

const PILL_TRACK =
  "flex items-center gap-1.5 rounded-lg border border-border/80 bg-[var(--p-header-bg)] p-1.5 shadow-sm backdrop-blur-md"

const PILL_ITEM_BASE =
  "relative flex h-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md text-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

const PILL_ITEM_IDLE =
  "border border-border/60 bg-[var(--p-pill)] text-foreground/85 hover:bg-[var(--p-pill-hover)] hover:text-foreground"

const PILL_ITEM_ACTIVE =
  "border border-foreground/25 bg-[var(--p-pill-hover)] text-foreground shadow-xs"

/**
 * Fixed, borderless floating studio header:
 * - Left: standalone `rounded-lg` Sidebar Toggle + Home + `All Items` shortcut
 * - Right: global studio utilities (`Search Ctrl+K`, `GitHub`, `Theme & Sound`).
 *   Item-specific actions live in the Bottom Floating Dock (`StudioDock`).
 */
export function StudioHeader({
  activeItem,
  isThemeDrawerOpen,
  onToggleThemeDrawer,
}: StudioHeaderProps) {
  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-3 py-3 select-none sm:top-3 sm:px-8 sm:py-3.5">
      {/* Top-left: Standalone Sidebar Toggle + Home + All Items */}
      <div className="pointer-events-auto flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarToggle
              variant="directional-arrow"
              size="lg"
              open={sidebarOpen}
              onOpenChange={() => {
                play("tap", { emphasis: "subtle" })
                toggleSidebar()
              }}
              aria-label="Toggle sidebar (Ctrl+B)"
              className="rounded-xl border border-border/80 bg-[var(--p-header-bg)] text-foreground shadow-sm backdrop-blur-md hover:bg-[var(--p-pill-hover)]"
            />
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-[11px]">
            {sidebarOpen ? "Close sidebar" : "Open sidebar"}{" "}
            <Kbd className="ml-1 font-mono text-[10px]">Ctrl+B</Kbd>
          </TooltipContent>
        </Tooltip>

        <div aria-label="Studio navigation" className={PILL_TRACK}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="/"
                onClick={() => play("tap", { emphasis: "subtle" })}
                aria-label="Back to home"
                className={cn(
                  PILL_ITEM_BASE,
                  "w-9 transition-transform hover:scale-[1.045] active:scale-[0.94]",
                  PILL_ITEM_IDLE
                )}
              >
                <HouseIcon size={17} aria-hidden="true" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              Home
            </TooltipContent>
          </Tooltip>

          <Link
            to="/ui"
            onClick={() => play("tap", { emphasis: "subtle" })}
            aria-current={!activeItem ? "page" : undefined}
            className={cn(
              PILL_ITEM_BASE,
              "gap-1.5 px-3 text-xs font-semibold transition-transform hover:scale-[1.045] active:scale-[0.94]",
              !activeItem ? PILL_ITEM_ACTIVE : PILL_ITEM_IDLE
            )}
          >
            <SquaresFourIcon size={16} aria-hidden="true" />
            <span>All Items</span>
          </Link>
        </div>
      </div>

      {/* Top-right: Global utilities (Search, GitHub, Theme) */}
      <div className="pointer-events-auto flex items-center">
        <div aria-label="Studio utilities" className={PILL_TRACK}>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                layout
                type="button"
                whileHover={{ scale: 1.045 }}
                whileTap={{ scale: 0.94 }}
                transition={HEADER_SPRING}
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  openCommandMenu()
                }}
                aria-label="Open command palette"
                className={cn(
                  PILL_ITEM_BASE,
                  "w-9 gap-2 text-xs font-medium sm:w-auto sm:px-3",
                  PILL_ITEM_IDLE
                )}
              >
                <MagnifyingGlassIcon size={15} aria-hidden="true" />
                <span className="hidden items-center gap-1 sm:flex">
                  <Kbd className="h-4.5 min-w-4.5 border-0 bg-current/10 px-1 font-mono text-[10px] text-current shadow-none">
                    Ctrl
                  </Kbd>
                  <Kbd className="h-4.5 min-w-4.5 border-0 bg-current/10 px-1 font-mono text-[10px] text-current shadow-none">
                    K
                  </Kbd>
                </span>
              </motion.button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              Search <Kbd className="ml-1 font-mono text-[10px]">Ctrl+K</Kbd>
            </TooltipContent>
          </Tooltip>

          <GitHubStarButton
            className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
          />
          <ModeToggle
            onClick={onToggleThemeDrawer}
            tooltipLabel="Theme & Sound"
            ariaExpanded={isThemeDrawerOpen}
            ariaControls="editorial-theme-drawer"
            className={cn(
              PILL_ITEM_BASE,
              "size-9 hover:scale-[1.045] active:scale-[0.94]",
              isThemeDrawerOpen ? PILL_ITEM_ACTIVE : PILL_ITEM_IDLE
            )}
          />
        </div>
      </div>
    </header>
  )
}
