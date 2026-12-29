import { HouseIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { play } from "cuelume"
import { type RefObject, useEffect, useState } from "react"

import { useIsMac } from "@/shared/hooks/use-is-mac"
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
  scrollContainerRef: RefObject<HTMLDivElement | null>
}

/**
 * Sticky outer strip (`h-12`) sitting on `bg-background` directly above
 * the rounded Stage Island, fading in a crisp bottom hairline on scroll:
 * - Left: Sidebar toggle | Home / All Items / Active item breadcrumb
 * - Right: Search (Ctrl+K) | GitHub, Theme
 */
export function StudioHeader({
  activeItem,
  isThemeDrawerOpen,
  onToggleThemeDrawer,
  scrollContainerRef,
}: StudioHeaderProps) {
  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)
  const activeItemId = activeItem?.id ?? null
  const isMac = useIsMac()

  const [scrollState, setScrollState] = useState<{
    itemId: string | null
    scrolled: boolean
  }>({ itemId: activeItemId, scrolled: false })

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el || !activeItemId) return

    const onScroll = () => {
      const scrolled = el.scrollTop > 8
      setScrollState((prev) =>
        prev.itemId === activeItemId && prev.scrolled === scrolled
          ? prev
          : { itemId: activeItemId, scrolled }
      )
    }

    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [scrollContainerRef, activeItemId])

  const isScrolled =
    Boolean(activeItemId) &&
    scrollState.itemId === activeItemId &&
    scrollState.scrolled

  return (
    <div className="sticky top-0 z-30 shrink-0 pt-0 pb-2 select-none sm:py-2">
      <header
        className={cn(
          "mx-auto flex h-12 w-full items-center justify-between gap-2 rounded-lg border px-2.5 transition-[max-width,background-color,border-color] duration-200 sm:gap-3 sm:px-3",
          isScrolled
            ? "max-w-3xl border-border bg-card"
            : "max-w-full border-transparent bg-transparent"
        )}
      >
        {/* Left: Sidebar Toggle | Home / All Items / Active Item */}
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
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
                aria-label={`Toggle sidebar (${isMac ? "⌘B" : "Ctrl+B"})`}
                className="size-9 rounded-md border-0 bg-transparent text-muted-foreground shadow-none transition-colors hover:bg-muted/70 hover:text-foreground [&_svg]:size-[18px]"
              />
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              {sidebarOpen ? "Close sidebar" : "Open sidebar"}{" "}
              <Kbd className="ml-1 font-mono text-[10px]">
                {isMac ? "⌘B" : "Ctrl+B"}
              </Kbd>
            </TooltipContent>
          </Tooltip>

          <span
            aria-hidden="true"
            className="mx-1 h-4 w-px shrink-0 bg-border/70"
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="/"
                onClick={() => play("tap", { emphasis: "subtle" })}
                aria-label="Back to home"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HouseIcon size={17} aria-hidden="true" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              Home
            </TooltipContent>
          </Tooltip>

          <span aria-hidden="true" className="text-sm text-muted-foreground/40">
            /
          </span>

          <Link
            to="/ui"
            onClick={() => play("tap", { emphasis: "subtle" })}
            aria-current={!activeItem ? "page" : undefined}
            aria-label="All Items"
            className={cn(
              "inline-flex h-9 min-w-0 items-center rounded-md px-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              !activeItem
                ? "text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <span className="truncate">All Items</span>
          </Link>

          {activeItem ? (
            <>
              <span
                aria-hidden="true"
                className="hidden text-sm text-muted-foreground/40 sm:inline"
              >
                /
              </span>
              <span className="hidden max-w-44 truncate px-1.5 text-sm font-medium text-foreground sm:inline md:max-w-64">
                {activeItem.title}
              </span>
            </>
          ) : null}
        </div>

        {/* Right: Unified Utility Toolbar — Search | GitHub | Theme */}
        <div
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-lg border p-1 transition-[background-color,border-color,box-shadow] duration-200",
            isScrolled
              ? "border-transparent bg-transparent p-0 shadow-none"
              : "border-border/80 bg-card shadow-xs"
          )}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  openCommandMenu()
                }}
                aria-label="Open command palette"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MagnifyingGlassIcon size={16} aria-hidden="true" />
                <span className="hidden items-center gap-0.5 sm:flex">
                  <Kbd className="h-5 min-w-5 border border-border/70 bg-transparent px-1.5 font-mono text-[11px] text-muted-foreground/80 shadow-none">
                    {isMac ? "⌘" : "Ctrl"}
                  </Kbd>
                  <Kbd className="h-5 min-w-5 border border-border/70 bg-transparent px-1.5 font-mono text-[11px] text-muted-foreground/80 shadow-none">
                    K
                  </Kbd>
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              Search{" "}
              <Kbd className="ml-1 font-mono text-[10px]">
                {isMac ? "⌘K" : "Ctrl+K"}
              </Kbd>
            </TooltipContent>
          </Tooltip>

          <span
            aria-hidden="true"
            className="mx-0.5 h-4 w-px shrink-0 bg-border/60"
          />

          <GitHubStarButton className="size-9 rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-[17px]" />
          <ModeToggle
            onClick={onToggleThemeDrawer}
            tooltipLabel="Theme"
            ariaExpanded={isThemeDrawerOpen}
            ariaControls="editorial-theme-drawer"
            className={cn(
              "size-9 rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-[17px]",
              isThemeDrawerOpen && "bg-muted text-foreground"
            )}
          />
        </div>
      </header>
    </div>
  )
}
