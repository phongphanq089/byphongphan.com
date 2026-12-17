import { Outlet, useRouterState } from "@tanstack/react-router"
import { useMemo, useState } from "react"

import { ThemePageCurl } from "@/features/theme-page-curl"
import { useScrollToTop } from "@/shared/hooks/use-scroll-to-top"
import { EdgeBlur } from "@/shared/ui/system/edge-blur"
import ProgressWhileScroll from "@/shared/ui/system/progress-while-scroll"
import { Footer } from "@/widgets/profile-footer"
import { EditorialHeader, EditorialThemeDrawer } from "@/widgets/profile-header"
import BottomMenu from "@/widgets/profile-header/bottom-menu"

import { EditorialResizableShell } from "./editorial-resizable-shell"
import { type GridContainerMaxWidth, GridLayoutContext } from "./grid-layout"

export interface SiteLayoutProps {
  children?: React.ReactNode
}

/**
 * Unified Master Site Layout for `_site` routes.
 * - Home (`/`): wraps content in EditorialResizableShell with editorial palette surface.
 * - Subpages (`/blog`, `/resources`, `/mcp`, etc.): preserves standard layout + bottom dock.
 */
export function SiteLayout({ children }: SiteLayoutProps) {
  useScrollToTop()
  const [isThemeDrawerOpen, setIsThemeDrawerOpen] = useState(false)

  // Use resolvedLocation so layout chrome stays synced with the actually rendered <Outlet /> during async transitions
  const currentPath = useRouterState({
    select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname,
  })
  const isHome =
    currentPath === "/" ||
    currentPath === "" ||
    currentPath.replace(/\/+$/, "") === ""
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
        className={`relative min-h-screen w-full overflow-x-clip antialiased selection:bg-pp-secondary/25 ${
          isHome ? "editorial-surface" : "bg-background text-foreground"
        }`}
      >
        {/* ─── MAIN CONTENT VIEWPORT ─── */}
        <main className="relative z-10 flex w-full flex-1 flex-col overflow-x-clip">
          {isHome ? (
            <EditorialResizableShell>
              <EditorialHeader
                isThemeDrawerOpen={isThemeDrawerOpen}
                onToggleThemeDrawer={() =>
                  setIsThemeDrawerOpen((prev) => !prev)
                }
              />
              {children ?? <Outlet />}
            </EditorialResizableShell>
          ) : (
            (children ?? <Outlet />)
          )}
        </main>

        {/* ─── BOTTOM FLOATING DOCK (SUBPAGES ONLY) ─── */}
        {!isHome && (
          <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 select-none sm:bottom-6">
            <div className="flex items-end gap-2.5 sm:gap-3">
              <BottomMenu />
              <div className="mb-[3px] shrink-0 lg:mb-1">
                <ProgressWhileScroll />
              </div>
            </div>
          </div>
        )}

        {/* ─── FULL-WIDTH PRODUCTION FOOTER ─── */}
        <div
          id="site-footer"
          className={`relative z-10 w-full ${isHome ? "editorial-surface" : ""}`}
        >
          <Footer variant={isHome ? "editorial" : "default"} />
        </div>

        {/* ─── FLOATING EDITORIAL THEME & SOUND DRAWER (HOME ONLY) ─── */}
        {isHome && (
          <EditorialThemeDrawer
            open={isThemeDrawerOpen}
            onClose={() => setIsThemeDrawerOpen(false)}
          />
        )}
      </div>

      {isHome && (
        <ThemePageCurl
          sourceSelector="#site-editorial-root"
          hidden={isThemeDrawerOpen}
        />
      )}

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
