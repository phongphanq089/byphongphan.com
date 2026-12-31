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
import { openCommandMenu } from "@/widgets/command-menu/use-command-menu"
import {
  EditorialThemeControl,
  GitHubStarButton,
} from "@/widgets/profile-header"

import type { StudioItem } from "../model/types"
import { type StudioViewport, useStudioStore } from "../store/studio-store"

function DesktopViewportIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden="true"
    >
      <rect x="2.5" y="3.5" width="15" height="10" rx="2.25" />
      <path d="M10 13.5v3" />
      <path d="M7 16.5h6" />
    </svg>
  )
}

function TabletViewportIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden="true"
    >
      <rect x="4" y="2.5" width="12" height="15" rx="2.25" />
      <path d="M9.5 15h1" />
    </svg>
  )
}

function MobileViewportIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden="true"
    >
      <rect x="5.75" y="2.5" width="8.5" height="15" rx="2.25" />
      <path d="M9.5 15h1" />
    </svg>
  )
}

const VIEWPORT_OPTIONS: readonly {
  id: StudioViewport
  label: string
  hint: string
  icon: () => React.JSX.Element
}[] = [
  {
    id: "desktop",
    label: "Desktop",
    hint: "Desktop · 100%",
    icon: DesktopViewportIcon,
  },
  {
    id: "tablet",
    label: "Tablet",
    hint: "Tablet · 768px",
    icon: TabletViewportIcon,
  },
  {
    id: "mobile",
    label: "Mobile",
    hint: "Mobile · 390px",
    icon: MobileViewportIcon,
  },
]

interface StudioHeaderProps {
  activeItem: StudioItem | null
  scrollContainerRef: RefObject<HTMLDivElement | null>
}

/**
 * Full-width sticky header (`h-14`) sitting above both `StudioSidebar` and
 * the Stage + Docs column. Uses a borderless progressive fade/blur veil on
 * scroll and separate standalone surface pills for right-side actions.
 */
export function StudioHeader({
  activeItem,
  scrollContainerRef,
}: StudioHeaderProps) {
  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)
  const viewport = useStudioStore((state) => state.viewport)
  const setViewport = useStudioStore((state) => state.setViewport)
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
    <div className="sticky top-0 z-30 w-full shrink-0 select-none">
      {/* Borderless progressive blur + gradient veil that softens content scrolling underneath */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 -bottom-5 bg-gradient-to-b from-background via-background/85 to-transparent [mask-image:linear-gradient(to_bottom,black_55%,transparent)] backdrop-blur-md transition-opacity duration-300",
          isScrolled ? "opacity-100" : "opacity-0"
        )}
      />

      <header className="relative flex h-14 w-full items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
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

        {/* Right: Standalone utility controls (no outer container chrome) */}
        <div className="flex shrink-0 items-center gap-1.5">
          {activeItem ? (
            <div
              role="radiogroup"
              aria-label="Preview viewport"
              className="hidden h-9 items-center gap-0.5 rounded-lg border border-border/60 bg-card p-1 lg:inline-flex"
            >
              {VIEWPORT_OPTIONS.map(({ id, label, hint, icon: Icon }) => {
                const active = viewport === id
                return (
                  <Tooltip key={id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={label}
                        onClick={() => {
                          if (viewport === id) return
                          play("tap", { emphasis: "subtle" })
                          setViewport(id)
                        }}
                        className={cn(
                          "inline-flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-muted text-foreground shadow-2xs"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Icon />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-[11px]">
                      {hint}
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>
          ) : null}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  openCommandMenu()
                }}
                aria-label="Open command palette"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-card px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
              >
                <MagnifyingGlassIcon size={16} aria-hidden="true" />
                <span className="hidden text-xs font-medium whitespace-nowrap md:inline">
                  Search
                </span>
                <span className="hidden items-center gap-0.5 sm:flex">
                  <Kbd className="h-5 min-w-5 rounded-md border border-border/60 bg-background/80 px-1.5 font-mono text-[10px] text-muted-foreground/80 shadow-none">
                    {isMac ? "⌘" : "Ctrl"}
                  </Kbd>
                  <Kbd className="h-5 min-w-5 rounded-md border border-border/60 bg-background/80 px-1.5 font-mono text-[10px] text-muted-foreground/80 shadow-none">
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

          <GitHubStarButton className="size-9 rounded-lg border-0 bg-card text-muted-foreground shadow-none transition-colors hover:bg-muted hover:text-foreground [&_svg]:size-[17px]" />
          <EditorialThemeControl />
        </div>
      </header>
    </div>
  )
}
