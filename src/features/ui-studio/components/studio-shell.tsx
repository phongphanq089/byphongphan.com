import { ArrowDownIcon, ArrowUpIcon } from "@phosphor-icons/react"
import { Outlet, useNavigate, useParams } from "@tanstack/react-router"
import { play } from "cuelume"
import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import { useKeyboardShortcuts } from "@/shared/hooks/use-keyboard-shortcuts"
import { cn } from "@/shared/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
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
    if (window.matchMedia("(min-width: 768px)").matches) {
      useStudioStore.getState().setSidebarOpen(true)
    }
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
      {/* Full-width sticky Header spanning above both Sidebar and Stage/Docs */}
      <StudioHeader
        activeItem={activeItem}
        isThemeDrawerOpen={isThemeDrawerOpen}
        onToggleThemeDrawer={() => setIsThemeDrawerOpen((prev) => !prev)}
        scrollContainerRef={scrollContainerRef}
      />

      {/* Horizontal Push Track (Desktop): Sidebar pushes Stage + Docs column */}
      <div
        className={cn(
          "flex w-full items-start",
          activeItem
            ? "min-h-[calc(100dvh-3.5rem)]"
            : "h-[calc(100dvh-3.5rem)] overflow-hidden"
        )}
      >
        <StudioSidebar activeSegment={segment} activeSlug={slug} />

        {/* Stage + Docs column */}
        <div
          className={cn(
            "relative flex w-full min-w-0 flex-1 flex-col px-2 pt-1 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3",
            !activeItem
              ? "h-full min-h-0 overflow-hidden pb-2 sm:pb-3"
              : "pb-0",
            sidebarOpen && "md:pl-0"
          )}
        >
          {/* Unified nested-bezel Stage Island (preview + compact doc tray in one frame) */}
          <section
            aria-label="Studio stage"
            className={cn(
              "relative isolate flex min-w-0 shrink-0 flex-col overflow-clip rounded-2xl border border-border/70 bg-card p-1.5 sm:p-2",
              activeItem
                ? "h-[calc(100dvh-4.25rem)] min-h-[460px] sm:h-[calc(100dvh-4.5rem)] sm:min-h-[520px]"
                : "h-full min-h-0 flex-1"
            )}
          >
            <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/40 bg-background">
              <Outlet />
              <StudioDock item={activeItem} onScrollToDocs={scrollToDocs} />
            </div>

            {activeItem ? (
              <div className="flex shrink-0 items-center justify-between gap-4 px-3 pt-3 pb-1.5 sm:px-4 sm:pt-3.5 sm:pb-2">
                <div className="min-w-0 flex-1">
                  <h1 className="text-sm font-medium tracking-tight text-foreground">
                    {activeItem.title}
                  </h1>
                  {activeItem.description ? (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {activeItem.description}
                    </p>
                  ) : null}
                </div>

                {docsAvailable ? (
                  <button
                    type="button"
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      scrollToDocs()
                    }}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border/60 bg-background px-3 text-xs font-medium text-foreground/90 transition-colors outline-none hover:border-foreground/25 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>Docs</span>
                    <ArrowDownIcon size={12} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* Below-the-fold Docs section (components & hooks only) */}
          {activeItem && docsAvailable ? (
            <div className="relative mt-2 flex flex-col">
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

      {/* Floating Editorial Theme Drawer */}
      <EditorialThemeDrawer
        open={isThemeDrawerOpen}
        onClose={() => setIsThemeDrawerOpen(false)}
      />

      {/* Floating bottom-right Back to Preview button when scrolled into Docs */}
      <StudioBackToTopButton
        scrollContainerRef={scrollContainerRef}
        activeItemId={activeItemId}
        enabled={docsAvailable}
        onScrollToStage={scrollToStage}
      />
    </div>
  )
}

function StudioBackToTopButton({
  scrollContainerRef,
  activeItemId,
  enabled,
  onScrollToStage,
}: {
  scrollContainerRef: RefObject<HTMLDivElement | null>
  activeItemId: string | null
  enabled: boolean
  onScrollToStage: () => void
}) {
  const [state, setState] = useState<{
    itemId: string | null
    visible: boolean
  }>({ itemId: activeItemId, visible: false })

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el || !activeItemId || !enabled) return

    const onScroll = () => {
      const visible = el.scrollTop > 280
      setState((prev) =>
        prev.itemId === activeItemId && prev.visible === visible
          ? prev
          : { itemId: activeItemId, visible }
      )
    }

    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [scrollContainerRef, activeItemId, enabled])

  const isVisible =
    enabled &&
    Boolean(activeItemId) &&
    state.itemId === activeItemId &&
    state.visible

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => {
            play("tap", { emphasis: "subtle" })
            onScrollToStage()
          }}
          aria-label="Back to preview"
          aria-hidden={!isVisible}
          tabIndex={isVisible ? 0 : -1}
          className={cn(
            "fixed right-4 bottom-4 z-40 inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-card/95 text-muted-foreground shadow-sm transition-all duration-200 outline-none hover:border-foreground/30 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:right-6 sm:bottom-6",
            isVisible
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          )}
        >
          <ArrowUpIcon size={16} aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="left" className="text-[11px]">
        Back to preview
      </TooltipContent>
    </Tooltip>
  )
}
