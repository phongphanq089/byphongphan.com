import { Outlet, useRouterState } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"

import { ThemePageCurl } from "@/features/theme-page-curl"
import { useScrollToTop } from "@/shared/hooks/use-scroll-to-top"
import { cn } from "@/shared/lib/utils"
import { EdgeBlur } from "@/shared/ui/system/edge-blur"
import ProgressWhileScroll from "@/shared/ui/system/progress-while-scroll"
import { Footer } from "@/widgets/profile-footer"
import { EditorialThemeDrawer, SiteHeader } from "@/widgets/profile-header"
import BottomMenu from "@/widgets/profile-header/bottom-menu"

import { EditorialResizableShell } from "./editorial-resizable-shell"
import { type GridContainerMaxWidth, GridLayoutContext } from "./grid-layout"

export interface SiteLayoutProps {
  children?: React.ReactNode
  defaultWidth?: number
}

/**
 * Unified Master Site Layout for `_site` routes.
 * Wraps all `_site` pages (`/`, `/blog`, `/resources`, `/mcp`, etc.) in the
 * shared EditorialResizableShell, EditorialHeader, editorial palette surface,
 * EditorialThemeDrawer, ThemePageCurl, BottomMenu, and Footer.
 */
export function SiteLayout({ children, defaultWidth }: SiteLayoutProps) {
  useScrollToTop()
  const [isThemeDrawerOpen, setIsThemeDrawerOpen] = useState(false)
  const [isFooterLandscapeVisible, setIsFooterLandscapeVisible] =
    useState(false)

  useEffect(() => {
    const el = document.getElementById("site-footer-landscape")
    if (!el || typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setIsFooterLandscapeVisible(entry.isIntersecting)
      },
      { threshold: 0.05 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Use resolvedLocation so layout chrome stays synced with the actually rendered <Outlet /> during async transitions
  const currentPath = useRouterState({
    select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname,
  })
  const isBlocks =
    currentPath === "/ui/blocks" || currentPath.startsWith("/ui/blocks/")
  const isDocsDetail = /^\/ui\/[^/]+\/[^/]+/.test(currentPath)

  const layoutMaxWidth: GridContainerMaxWidth = isBlocks
    ? "wide"
    : isDocsDetail
      ? "6xl"
      : "default"

  const gridContextValue = useMemo(
    () => ({ maxWidth: layoutMaxWidth }),
    [layoutMaxWidth]
  )

  return (
    <GridLayoutContext.Provider value={gridContextValue}>
      <div
        id="site-editorial-root"
        className="relative min-h-screen w-full overflow-x-clip bg-background text-foreground antialiased"
      >
        {/* ─── MAIN CONTENT VIEWPORT ─── */}
        <main className="relative z-10 flex w-full flex-1 flex-col overflow-x-clip">
          <EditorialResizableShell defaultWidth={defaultWidth}>
            <SiteHeader
              isThemeDrawerOpen={isThemeDrawerOpen}
              onToggleThemeDrawer={() => setIsThemeDrawerOpen((prev) => !prev)}
            />
            {children ?? <Outlet />}
          </EditorialResizableShell>
        </main>

        {/* ─── BOTTOM FLOATING MENU (MOBILE / TABLET ONLY) ─── */}
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 select-none sm:bottom-6 lg:hidden">
          <BottomMenu />
        </div>

        {/* ─── SCROLL TO TOP (BOTTOM RIGHT) ─── */}
        <div
          aria-hidden={isFooterLandscapeVisible || undefined}
          className={cn(
            "fixed right-5 bottom-24 z-50 transition-all duration-300 select-none sm:right-6",
            isFooterLandscapeVisible
              ? "pointer-events-none translate-y-2 scale-90 opacity-0"
              : "translate-y-0 scale-100 opacity-100"
          )}
        >
          <ProgressWhileScroll />
        </div>

        {/* ─── FULL-WIDTH PRODUCTION FOOTER ─── */}
        <div id="site-footer" className="relative z-10 w-full">
          <Footer variant="editorial" />
        </div>

        {/* ─── FLOATING EDITORIAL THEME & SOUND DRAWER ─── */}
        <EditorialThemeDrawer
          open={isThemeDrawerOpen}
          onClose={() => setIsThemeDrawerOpen(false)}
        />
      </div>

      <ThemePageCurl
        sourceSelector="#site-editorial-root"
        hidden={isThemeDrawerOpen}
      />

      {/* Mobile EdgeBlur — smaller height, visible below md */}
      <div className="md:hidden">
        <EdgeBlur position="bottom" height={30} />
      </div>
      {/* Desktop EdgeBlur — taller height, visible at md+ */}
      <div className="hidden md:block">
        <EdgeBlur position="bottom" height={70} />
      </div>
    </GridLayoutContext.Provider>
  )
}
