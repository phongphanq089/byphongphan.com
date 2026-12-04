import {
  HouseIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { play } from "cuelume"
import { motion } from "motion/react"

import { cn } from "@/shared/lib/utils"
import {
  Kbd,
  ModeToggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui"
import { openCommandMenu } from "@/widgets/command-menu/use-command-menu"
import { GitHubStarButton } from "@/widgets/profile-header"

import type { StudioItem } from "../model/types"
import { useStudioStore } from "../store/studio-store"

interface StudioHeaderProps {
  activeItem: StudioItem | null
}

const HEADER_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.7,
}

const PILL_TRACK =
  "flex items-center gap-1.5 rounded-lg border border-black/[0.06] bg-background/90 p-1.5 shadow-sm backdrop-blur-md dark:border-white/[0.08] dark:bg-background/90"

const PILL_ITEM_BASE =
  "relative flex h-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md text-[#161618] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:text-[#F3F3F4]"

const PILL_ITEM_IDLE =
  "border border-border/60 bg-muted/70 hover:bg-muted dark:border-white/[0.06] dark:bg-[#202023] dark:hover:bg-[#262629]"

const PILL_ITEM_ACTIVE =
  "border border-border bg-muted shadow-xs dark:border-white/[0.12] dark:bg-[#29292C]"

/**
 * Fixed, borderless floating studio header:
 * - Left: standalone `rounded-lg` Sidebar Toggle + Home + `All Items` shortcut
 * - Right: global studio utilities (`Search Ctrl+K`, `GitHub`, `Theme Toggle`).
 *   Item-specific actions live in the Bottom Floating Dock (`StudioDock`).
 */
export function StudioHeader({ activeItem }: StudioHeaderProps) {
  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-3 py-3 select-none sm:top-3 sm:px-8 sm:py-3.5">
      {/* Top-left: Sidebar Toggle + Home + All Items */}
      <div className="pointer-events-auto flex items-center">
        <div aria-label="Studio navigation" className={PILL_TRACK}>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                layout
                type="button"
                aria-label="Toggle sidebar (Ctrl+B)"
                aria-expanded={sidebarOpen}
                whileHover={sidebarOpen ? undefined : { scale: 1.045 }}
                whileTap={{ scale: 0.94 }}
                transition={HEADER_SPRING}
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  toggleSidebar()
                }}
                className={cn(
                  PILL_ITEM_BASE,
                  "w-9",
                  sidebarOpen ? PILL_ITEM_ACTIVE : PILL_ITEM_IDLE
                )}
              >
                <SidebarSimpleIcon size={18} weight="fill" aria-hidden="true" />
              </motion.button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              {sidebarOpen ? "Close sidebar" : "Open sidebar"}{" "}
              <Kbd className="ml-1 font-mono text-[10px]">Ctrl+B</Kbd>
            </TooltipContent>
          </Tooltip>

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
            className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
          />
        </div>
      </div>
    </header>
  )
}
