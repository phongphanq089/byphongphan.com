import { Link, useRouterState } from "@tanstack/react-router"
import { Contrast, Search } from "lucide-react"

import { MAIN_NAV_ITEMS, siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { GitHub } from "@/shared/ui/icons/github"
import { PPPixelMark } from "@/shared/ui/icons/pp-pixel-mark"
import { openCommandMenu } from "@/widgets/command-menu"

export type EditorialHeaderProps = {
  isThemeDrawerOpen: boolean
  onToggleThemeDrawer: () => void
}

export function EditorialHeader({
  isThemeDrawerOpen,
  onToggleThemeDrawer,
}: EditorialHeaderProps) {
  const pathname = useRouterState({
    select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname,
  })
  const normalizedPath = pathname.replace(/\/+$/, "") || "/"

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <header
      className="editorial-border sticky top-0 z-30 flex h-12 items-center justify-between gap-4 border-b px-4 backdrop-blur-md sm:px-5"
      style={{ backgroundColor: "var(--p-header-bg)" }}
    >
      {/* Left: Geometric PP Brand Mark */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleScrollTop}
            aria-label="Scroll to top"
            className="inline-flex shrink-0 cursor-pointer items-center transition-opacity hover:opacity-80"
          >
            <PPPixelMark size={30} />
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
          className="editorial-nav-links items-center gap-4 text-[13px] font-medium"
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
                    ? "text-[var(--p-fg)]"
                    : "editorial-muted hover:text-[var(--p-fg)]"
                )}
              >
                {item.id === "ui" ? "UI" : item.title}
              </Link>
            )
          })}
        </nav>

        <span
          aria-hidden="true"
          className="editorial-nav-links h-3.5 w-px shrink-0"
          style={{ backgroundColor: "var(--p-border)" }}
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => openCommandMenu()}
              aria-label="Search"
              className="editorial-muted inline-flex shrink-0 cursor-pointer items-center gap-1.5 transition-colors hover:text-[var(--p-fg)]"
            >
              <Search className="size-3.5 shrink-0" />
              <span className="editorial-search-kbd items-center gap-1">
                <kbd
                  className="editorial-border rounded border px-1.5 py-0.5 text-[10px] leading-none font-medium"
                  style={{ backgroundColor: "var(--p-pill)" }}
                >
                  Ctrl
                </kbd>
                <kbd
                  className="editorial-border rounded border px-1.5 py-0.5 text-[10px] leading-none font-medium"
                  style={{ backgroundColor: "var(--p-pill)" }}
                >
                  K
                </kbd>
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            Search (Ctrl+K)
          </TooltipContent>
        </Tooltip>

        <span
          aria-hidden="true"
          className="h-3.5 w-px shrink-0"
          style={{ backgroundColor: "var(--p-border)" }}
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={siteConfig.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="editorial-muted inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:text-[var(--p-fg)]"
            >
              <GitHub size={15} className="shrink-0" />
            </a>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            GitHub
          </TooltipContent>
        </Tooltip>

        <span
          aria-hidden="true"
          className="h-3.5 w-px shrink-0"
          style={{ backgroundColor: "var(--p-border)" }}
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onToggleThemeDrawer}
              aria-expanded={isThemeDrawerOpen}
              aria-controls="editorial-theme-drawer"
              aria-label="Themes"
              className={cn(
                "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors",
                isThemeDrawerOpen
                  ? "text-[var(--p-fg)]"
                  : "editorial-muted hover:text-[var(--p-fg)]"
              )}
            >
              <Contrast className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            Theme &amp; Sound
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
