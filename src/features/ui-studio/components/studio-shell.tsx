import { ArrowDownIcon } from "@phosphor-icons/react"
import { Outlet, useNavigate, useParams } from "@tanstack/react-router"
import { play } from "cuelume"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { useKeyboardShortcuts } from "@/shared/hooks/use-keyboard-shortcuts"
import { cn } from "@/shared/lib/utils"
import { Footer } from "@/widgets/profile-footer"
import { EditorialThemeDrawer } from "@/widgets/profile-header"

import { useStudioKeyboard } from "../hooks/use-studio-keyboard"
import type { StudioItem } from "../model/types"
import {
  getStudioAdjacentItems,
  getStudioItemHref,
  resolveStudioItem,
} from "../model/unified-registry.adapter"
import { rehydrateStudioPrefs, useStudioStore } from "../store/studio-store"
import { StudioCodeDrawer } from "./studio-code-overlay"
import { StudioDock } from "./studio-dock"
import { StudioDocsView } from "./studio-docs-view"
import { StudioHeader } from "./studio-header"
import { StudioSidebar } from "./studio-sidebar"

/**
 * Minimalist Borderless Studio Shell (`/ui`):
 * - Fixed floating header (`StudioHeader`): left navigation + right global utilities
 * - Always-push sidebar (`StudioSidebar`): expands smoothly beside content on desktop,
 *   pushes live stage right on mobile with X-style edge peek
 * - Vertical Stage-first flow on detail pages:
 *   1. Generous Stage Island at top with Bottom Floating Dock (`StudioDock`)
 *   2. Centered `"About this component"` affordance pill leading down to Docs
 *   3. Full-width 2-column Docs section (`StudioDocsView`) with sticky TOC
 * - Inset Right Drawer (`StudioCodeDrawer`) for source code inspection
 */
export function StudioShell() {
  const rawParams = useParams({ strict: false }) as {
    collection?: string
    slug?: string
  }
  const segment =
    typeof rawParams.collection === "string" ? rawParams.collection : null
  const slug = typeof rawParams.slug === "string" ? rawParams.slug : null

  const record = segment && slug ? resolveStudioItem(segment, slug) : undefined
  const activeItem = record?.item ?? null
  const activeItemId = activeItem?.id ?? null
  const docsAvailable =
    activeItem !== null && activeItem.collection !== "blocks"

  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const codeOpen = useStudioStore((state) => state.codeOpen)
  const setCodeOpen = useStudioStore((state) => state.setCodeOpen)
  const syncActiveItem = useStudioStore((state) => state.syncActiveItem)
  const [isThemeDrawerOpen, setIsThemeDrawerOpen] = useState(false)

  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    syncActiveItem(activeItemId, docsAvailable)
    scrollContainerRef.current?.scrollTo({ top: 0 })
  }, [activeItemId, docsAvailable, syncActiveItem])

  useEffect(() => {
    void rehydrateStudioPrefs()
  }, [])

  const navigate = useNavigate()

  const scrollToDocs = useCallback(() => {
    const docsEl = document.getElementById("studio-docs")
    docsEl?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  const scrollToStage = useCallback(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  const onEscape = () => {
    if (isThemeDrawerOpen) {
      setIsThemeDrawerOpen(false)
      return
    }
    const state = useStudioStore.getState()
    if (state.codeOpen) {
      state.setCodeOpen(false)
      return
    }
    if (state.sidebarOpen) {
      state.setSidebarOpen(false)
      return
    }
    if (activeItemId) {
      if (segment) {
        void navigate({
          to: "/ui/$collection",
          params: { collection: segment },
        })
        return
      }
      void navigate({ to: "/ui" })
    }
  }

  useStudioKeyboard({ onEscape, onScrollToDocs: scrollToDocs })

  const { prev, next } = useMemo(
    () =>
      activeItem
        ? getStudioAdjacentItems(activeItem)
        : { prev: undefined, next: undefined },
    [activeItem]
  )
  const goAdjacent = (
    target: StudioItem | undefined,
    direction: "back" | "forward"
  ) => {
    if (!target) return
    play("attention", { direction, emphasis: "subtle" })
    void navigate({ href: getStudioItemHref(target) })
  }
  useKeyboardShortcuts("left", () => goAdjacent(prev, "back"), {
    enabled: Boolean(prev),
    preventDefault: true,
  })
  useKeyboardShortcuts("right", () => goAdjacent(next, "forward"), {
    enabled: Boolean(next),
    preventDefault: true,
  })

  return (
    <div
      ref={scrollContainerRef}
      className={cn(
        "relative no-scrollbar h-dvh w-screen overflow-x-hidden bg-background text-foreground",
        activeItem ? "overflow-y-auto scroll-smooth" : "overflow-hidden"
      )}
    >
      {/* Fixed, borderless floating top header */}
      <StudioHeader
        activeItem={activeItem}
        isThemeDrawerOpen={isThemeDrawerOpen}
        onToggleThemeDrawer={() => setIsThemeDrawerOpen((prev) => !prev)}
      />

      {/* Horizontal Push Track (Desktop): Sidebar pushes Stage + Docs column */}
      <div
        className={cn(
          "flex w-full items-start",
          activeItem ? "min-h-dvh" : "h-full overflow-hidden"
        )}
      >
        <StudioSidebar activeSegment={segment} activeSlug={slug} />

        {/* Stage + Docs column */}
        <div
          className={cn(
            "relative flex w-full min-w-0 flex-1 flex-col px-2 pt-2 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3 sm:pt-3",
            !activeItem
              ? "h-full min-h-0 overflow-hidden pb-2 sm:pb-3"
              : "pb-0",
            sidebarOpen && "md:pl-0"
          )}
        >
          {/* Rounded elevated Stage Island */}
          <section
            aria-label="Studio stage"
            className={cn(
              "relative flex min-w-0 shrink-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60",
              activeItem && docsAvailable
                ? "h-[calc(100dvh-4.25rem)] min-h-[500px]"
                : activeItem
                  ? "h-[calc(100dvh-1.5rem)] min-h-[500px]"
                  : "h-full min-h-0 flex-1"
            )}
          >
            <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden">
              <Outlet />
              <StudioDock item={activeItem} onScrollToDocs={scrollToDocs} />
            </div>
          </section>

          {/* Below-the-fold Docs section (components & hooks only) */}
          {activeItem && docsAvailable ? (
            <div className="relative mt-5 flex flex-col">
              {/* "About this component" pill straddling the Docs top hairline */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex -translate-y-1/2 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    play("tap", { emphasis: "subtle" })
                    scrollToDocs()
                  }}
                  className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/70 bg-background px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:border-border hover:bg-muted/60 hover:text-foreground"
                >
                  <span>About this component</span>
                  <ArrowDownIcon size={13} aria-hidden="true" />
                </button>
              </div>

              <StudioDocsView
                item={activeItem}
                onScrollToStage={scrollToStage}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Full-width site Footer, completely separate below Sidebar + Stage/Docs */}
      {activeItem ? <Footer variant="editorial" /> : null}

      {/* Inset Right Drawer for Source Code */}
      {activeItem ? (
        <StudioCodeDrawer
          item={activeItem}
          open={codeOpen}
          onOpenChange={setCodeOpen}
        />
      ) : null}

      {/* Floating Editorial Theme & Sound Drawer */}
      <EditorialThemeDrawer
        open={isThemeDrawerOpen}
        onClose={() => setIsThemeDrawerOpen(false)}
      />
    </div>
  )
}
