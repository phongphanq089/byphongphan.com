import { ListBulletsIcon } from "@phosphor-icons/react"
import { useEffect, useMemo, useState } from "react"

import { cn } from "@/shared/lib/utils"
import {
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/core/drawer"
import {
  LineNav,
  type LineNavGroup,
  type LineNavItem,
} from "@/shared/ui/core/line-nav"

import type { BlogTocHeading } from "../types"

export interface BlogTocNavProps {
  headings: BlogTocHeading[]
}

function useBlogTocState(headings: BlogTocHeading[]) {
  const [activeId, setActiveId] = useState<string>(() => headings[0]?.id ?? "")
  const [footerVisible, setFooterVisible] = useState(false)

  const currentActiveId = headings.some((h) => h.id === activeId)
    ? activeId
    : (headings[0]?.id ?? "")

  useEffect(() => {
    if (headings.length < 2 || typeof IntersectionObserver === "undefined") {
      return
    }

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible?.target.id) {
          setActiveId(visible.target.id)
        }
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: 0,
      }
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [headings])

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    const footerEl = document.getElementById("site-footer")
    if (!footerEl) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFooterVisible(Boolean(entry?.isIntersecting))
      },
      { threshold: 0 }
    )

    observer.observe(footerEl)
    return () => observer.disconnect()
  }, [])

  const navItems: LineNavItem[] = useMemo(
    () =>
      headings.map((h, idx) => ({
        href: `#${h.id}`,
        index: idx + 1,
        title:
          h.level === 3 ? (
            <span className="pl-2 text-muted-foreground">{h.text}</span>
          ) : (
            h.text
          ),
      })),
    [headings]
  )

  const scrollToHeading = (
    item: LineNavItem | LineNavGroup,
    event: React.MouseEvent<HTMLAnchorElement>,
    onAfterSelect?: () => void
  ) => {
    if (!item.href || !item.href.startsWith("#")) return
    event.preventDefault()

    const id = item.href.slice(1)
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
      setActiveId(id)
      window.history.replaceState(null, "", `#${id}`)
    }
    onAfterSelect?.()
  }

  return {
    currentActiveId,
    footerVisible,
    navItems,
    scrollToHeading,
  }
}

export function BlogTocNav({ headings }: BlogTocNavProps) {
  const { currentActiveId, footerVisible, navItems, scrollToHeading } =
    useBlogTocState(headings)

  if (headings.length < 2) return null

  return (
    <aside
      aria-label="On this page"
      className={cn(
        "fixed top-20 right-4 z-20 hidden w-52 transition-opacity duration-200 xl:block 2xl:right-8 2xl:w-56",
        footerVisible && "pointer-events-none opacity-0"
      )}
    >
      <div className="mb-2 flex items-center justify-between border-b border-border/60 pb-2">
        <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
          On this page
        </span>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {headings.length}
        </span>
      </div>

      <div className="no-scrollbar max-h-[calc(100vh-10rem)] overflow-y-auto">
        <LineNav
          variant="studio"
          items={navItems}
          activeHref={`#${currentActiveId}`}
          scrollActiveIntoView={false}
          onItemClick={(item, event) => scrollToHeading(item, event)}
          className="w-full"
        />
      </div>
    </aside>
  )
}

export function BlogTocMobileTrigger({ headings }: BlogTocNavProps) {
  const [open, setOpen] = useState(false)
  const { currentActiveId, navItems, scrollToHeading } =
    useBlogTocState(headings)

  if (headings.length < 2) return null

  return (
    <div className="xl:hidden">
      <Drawer position="right" open={open} onOpenChange={setOpen}>
        <DrawerTrigger
          render={
            <button
              type="button"
              aria-label="Open article sections"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <ListBulletsIcon className="size-3.5" />
              <span>Sections</span>
              <span className="tabular-nums opacity-70">{headings.length}</span>
            </button>
          }
        />
        <DrawerPopup
          position="right"
          showBar
          className="w-[280px] p-0 sm:max-w-xs"
        >
          <DrawerHeader className="border-b border-border/60 px-4 py-3 text-left">
            <DrawerTitle className="font-mono text-xs font-medium tracking-wider uppercase">
              On this page
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              Jump to a section in this article
            </DrawerDescription>
          </DrawerHeader>

          <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-3">
            <LineNav
              variant="studio"
              items={navItems}
              activeHref={`#${currentActiveId}`}
              scrollActiveIntoView={false}
              onItemClick={(item, event) =>
                scrollToHeading(item, event, () => setOpen(false))
              }
              className="w-full"
            />
          </div>
        </DrawerPopup>
      </Drawer>
    </div>
  )
}
