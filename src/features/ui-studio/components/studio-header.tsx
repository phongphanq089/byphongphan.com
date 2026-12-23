import {
  HouseIcon,
  MagnifyingGlassIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { play } from "cuelume"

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

/**
 * Borderless outer strip (`h-11`) sitting on `bg-background` directly above
 * the rounded Stage Island, aligned flush with its left/right edges:
 * - Left: Sidebar toggle | Home / All Items / Active item breadcrumb
 * - Right: Search (Ctrl+K) | GitHub, Theme & Sound
 */
export function StudioHeader({
  activeItem,
  isThemeDrawerOpen,
  onToggleThemeDrawer,
}: StudioHeaderProps) {
  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)

  return (
    <header className="relative z-30 flex h-11 shrink-0 items-center justify-between gap-3 bg-transparent px-1 select-none">
      {/* Left: Sidebar Toggle | Home / All Items / Active Item */}
      <div className="flex min-w-0 items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarToggle
              variant="directional-arrow"
              size="sm"
              open={sidebarOpen}
              onOpenChange={() => {
                play("tap", { emphasis: "subtle" })
                toggleSidebar()
              }}
              aria-label="Toggle sidebar (Ctrl+B)"
              className="size-8 rounded-md border-0 bg-transparent text-muted-foreground shadow-none transition-colors hover:bg-muted hover:text-foreground [&_svg]:size-4.5"
            />
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-[11px]">
            {sidebarOpen ? "Close sidebar" : "Open sidebar"}{" "}
            <Kbd className="ml-1 font-mono text-[10px]">Ctrl+B</Kbd>
          </TooltipContent>
        </Tooltip>

        <span
          aria-hidden="true"
          className="mx-1 h-3.5 w-px shrink-0 bg-border/80"
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              to="/"
              onClick={() => play("tap", { emphasis: "subtle" })}
              aria-label="Back to home"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <HouseIcon size={15} aria-hidden="true" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-[11px]">
            Home
          </TooltipContent>
        </Tooltip>

        <span aria-hidden="true" className="text-xs text-muted-foreground/35">
          /
        </span>

        <Link
          to="/ui"
          onClick={() => play("tap", { emphasis: "subtle" })}
          aria-current={!activeItem ? "page" : undefined}
          aria-label="All Items"
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            !activeItem
              ? "bg-muted/70 text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          <SquaresFourIcon size={15} aria-hidden="true" />
          <span>All Items</span>
        </Link>

        {activeItem ? (
          <>
            <span
              aria-hidden="true"
              className="hidden text-xs text-muted-foreground/35 md:inline"
            >
              /
            </span>
            <span className="hidden max-w-44 truncate text-xs font-medium text-foreground md:inline">
              {activeItem.title}
            </span>
          </>
        ) : null}
      </div>

      {/* Right: Search | GitHub, Theme & Sound */}
      <div className="flex shrink-0 items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => {
                play("tap", { emphasis: "subtle" })
                openCommandMenu()
              }}
              aria-label="Open command palette"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground transition-colors outline-none hover:bg-muted/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:gap-2"
            >
              <MagnifyingGlassIcon size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <span className="hidden items-center gap-0.5 sm:flex">
                <Kbd className="h-4 min-w-4 border border-border/70 bg-transparent px-1 font-mono text-[10px] text-muted-foreground/80 shadow-none">
                  Ctrl
                </Kbd>
                <Kbd className="h-4 min-w-4 border border-border/70 bg-transparent px-1 font-mono text-[10px] text-muted-foreground/80 shadow-none">
                  K
                </Kbd>
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-[11px]">
            Search <Kbd className="ml-1 font-mono text-[10px]">Ctrl+K</Kbd>
          </TooltipContent>
        </Tooltip>

        <span
          aria-hidden="true"
          className="mx-1 h-3.5 w-px shrink-0 bg-border/80"
        />

        <GitHubStarButton className="size-8 rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted/70 hover:text-foreground" />
        <ModeToggle
          onClick={onToggleThemeDrawer}
          tooltipLabel="Theme & Sound"
          ariaExpanded={isThemeDrawerOpen}
          ariaControls="editorial-theme-drawer"
          className={cn(
            "size-8 rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            isThemeDrawerOpen && "bg-muted text-foreground"
          )}
        />
      </div>
    </header>
  )
}
