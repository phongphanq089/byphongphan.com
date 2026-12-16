import { Outlet, useRouterState } from "@tanstack/react-router"
import { useMemo } from "react"

import { DraftingTimeReadout } from "@/features/home/components/drafting-time-readout"
import { FullWidthCaliperRuler } from "@/features/home/components/full-width-caliper-ruler"
import { ScrollIndicator } from "@/registry/animated/scroll-indicator"
import { HOME_TOC_ITEMS } from "@/shared/config"
import { useScrollToTop } from "@/shared/hooks/use-scroll-to-top"
import { useTocRailSections } from "@/shared/hooks/use-toc-rail-sections"
import { ArchitecturalSpine } from "@/shared/ui/system/architectural-spine"
import { EdgeBlur } from "@/shared/ui/system/edge-blur"
import ProgressWhileScroll from "@/shared/ui/system/progress-while-scroll"
import { Footer } from "@/widgets/profile-footer"
import BottomMenu from "@/widgets/profile-header/bottom-menu"

import { type GridContainerMaxWidth, GridLayoutContext } from "./grid-layout"

export interface SiteDraftingLayoutProps {
  children?: React.ReactNode
}

/**
 * Unified Master Site Layout (Architectural Drafting Shell)
 *
 * Serves as the single root layout for the entire `_site` route tree:
 * - Home route (`/`):
 *   - Edge-to-edge CAD Caliper Ruler at #banner
 *   - Origin & Time live status bar
 *   - Continuous 6-hairline architectural drafting spine
 *   - LineNav-style ScrollIndicator on the right rail
 * - Subpages (`/blog`, `/resources`, `/mcp`, etc.):
 *   - Full-width content with responsive GridContainer maxWidth
 * - All routes:
 *   - Bottom centered Liquid Glass dynamic dock (BottomMenu + ProgressWhileScroll)
 *   - EdgeBlur
 *   - Production Footer with PhongPhan spotlight watermark
 */

/**
 * Mounts home TOC section measurement listeners only when viewing `/`.
 */
function HomeScrollRail() {
  const homeRailSections = useTocRailSections(HOME_TOC_ITEMS)

  return (
    <ScrollIndicator
      sections={homeRailSections}
      className="fixed top-1/2 right-6 z-40 hidden h-[440px] -translate-y-1/2 lg:flex"
    />
  )
}

export function SiteDraftingLayout({ children }: SiteDraftingLayoutProps) {
  useScrollToTop()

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
      <div className="relative min-h-screen w-full overflow-x-clip bg-background text-foreground antialiased selection:bg-pp-secondary/25">
        {/* ─── SCROLL INDICATOR RAIL (LINENAV PROXIMITY WAVE) ─── */}
        {isHome && <HomeScrollRail />}

        {/* ─── CONTINUOUS ARCHITECTURAL SPINE (6 VERTICAL HAIRLINES TOP TO BOTTOM) ─── */}
        {isHome && <ArchitecturalSpine />}

        {/* ─── TOP FULL-WIDTH CAD CALIPER RULER (EDGE-TO-EDGE) ─── */}
        {isHome && (
          <div id="banner" className="relative z-10">
            <FullWidthCaliperRuler />
          </div>
        )}

        {/* ─── ARCHITECTURAL ORIGIN & TIME READOUT (HOME ONLY) ─── */}
        {isHome && (
          <div className="relative z-10 mx-auto w-full max-w-[1024px] px-4 pt-6 pb-2 select-none sm:px-6">
            <div className="relative flex items-center justify-end pb-6">
              <DraftingTimeReadout />
            </div>
          </div>
        )}

        {/* ─── MAIN CONTENT VIEWPORT ─── */}
        <main className="relative z-10 flex w-full flex-1 flex-col overflow-x-clip">
          {children ?? <Outlet />}
        </main>

        {/* ─── BOTTOM FLOATING DOCK ─── */}
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 select-none sm:bottom-6">
          <div className="flex items-end gap-2.5 sm:gap-3">
            <BottomMenu />
            <div className="mb-[3px] shrink-0 lg:mb-1">
              <ProgressWhileScroll />
            </div>
          </div>
        </div>

        {/* ─── FULL-WIDTH PRODUCTION FOOTER ─── */}
        <div className="relative z-10 w-full border-t border-border pt-12">
          <Footer />
        </div>
      </div>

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
