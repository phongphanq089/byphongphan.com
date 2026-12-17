import { Link, useRouterState } from "@tanstack/react-router"
import { Search } from "lucide-react"

import { MAIN_NAV_ITEMS, siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { GitHub } from "@/shared/ui/icons/github"
import { PPPixelMark } from "@/shared/ui/icons/pp-pixel-mark"
import { ModeToggle } from "@/shared/ui/system/mode-toggle"
import { openCommandMenu } from "@/widgets/command-menu"

export type SiteHeaderProps = {
  isThemeDrawerOpen: boolean
  onToggleThemeDrawer: () => void
}

export function SiteHeader({
  isThemeDrawerOpen,
  onToggleThemeDrawer,
}: SiteHeaderProps) {
  const pathname = useRouterState({
    select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname,
  })
  const normalizedPath = pathname.replace(/\/+$/, "") || "/"

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-4 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-5">
      {/* Left: Geometric PP Brand Mark */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleScrollTop}
            aria-label="Scroll to top"
            className="inline-flex shrink-0 cursor-pointer items-center transition-opacity hover:opacity-80"
          >
            <PPPixelMark size={40} variant="glow" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6}>
          Back to top
        </TooltipContent>
      </Tooltip>

      {/* Right: Plain Text Nav | Search Ctrl K | GitHub | Theme */}
      <div className="flex min-w-0 items-center gap-3">
        <nav
          aria-label="Main Navigation"
          className="hidden items-center gap-4 text-[13px] font-medium @[540px]:inline-flex"
        >
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive =
              item.link === "/"
                ? normalizedPath === "/"
                : normalizedPath === item.link ||
                  normalizedPath.startsWith(`${item.link}/`)

            return (
              <Link
                key={item.id}
                to={item.link}
                className={cn(
                  "whitespace-nowrap transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.id === "ui" ? "UI" : item.title}
              </Link>
            )
          })}
        </nav>

        <span
          aria-hidden="true"
          className="hidden h-3.5 w-px shrink-0 bg-border @[540px]:inline-flex"
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => openCommandMenu()}
              aria-label="Search"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Search className="size-3.5 shrink-0" />
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] leading-none font-medium">
                  Ctrl
                </kbd>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] leading-none font-medium">
                  K
                </kbd>
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            Search (Ctrl+K)
          </TooltipContent>
        </Tooltip>

        <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-border" />

        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={siteConfig.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
            >
              <GitHub size={15} className="shrink-0" />
            </a>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            GitHub
          </TooltipContent>
        </Tooltip>

        <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-border" />

        <ModeToggle
          onClick={onToggleThemeDrawer}
          tooltipLabel="Theme & Sound"
          ariaExpanded={isThemeDrawerOpen}
          ariaControls="editorial-theme-drawer"
          className={cn(
            "size-7 cursor-pointer rounded-md bg-transparent shadow-none hover:scale-100 hover:bg-transparent",
            isThemeDrawerOpen
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        />
      </div>
    </header>
  )
}
