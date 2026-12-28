import { useRef } from "react"

import {
  ScrollIndicator,
  type ScrollIndicatorSection,
} from "@/registry/animated/scroll-indicator"
import { Skeleton } from "@/registry/ui/skeleton"

const DEMO_SECTIONS: ScrollIndicatorSection[] = [
  { id: "intro", title: "Introduction", level: 2 },
  { id: "layout", title: "Layout", level: 2 },
  { id: "behavior", title: "Behavior", level: 2 },
  { id: "accessibility", title: "Accessibility", level: 2 },
  { id: "notes", title: "Notes", level: 2 },
]

export function ScrollIndicatorDemo() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  return (
    <div className="relative flex size-full min-h-0 w-full overflow-hidden bg-background select-none">
      {/* Scrollable reading container */}
      <div
        ref={scrollContainerRef}
        className="size-full overflow-y-auto overscroll-y-auto scroll-smooth px-6 py-10 pr-16 sm:px-10 sm:py-14 sm:pr-24"
      >
        <article className="mx-auto flex max-w-xl flex-col gap-16 pb-40">
          <header className="space-y-2 border-b border-border/60 pb-6">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Scroll Indicator
            </h2>
            <p className="text-sm text-muted-foreground">
              Scroll this pane or hover the rail on the right to jump between
              sections.
            </p>
          </header>

          {DEMO_SECTIONS.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              data-section-index={index}
              className="flex min-h-[260px] scroll-mt-10 flex-col gap-4"
            >
              <h3 className="text-base font-medium tracking-tight text-foreground">
                {section.title}
              </h3>

              <Skeleton className="h-36 w-full animate-none rounded-xl border-border/50 bg-muted/45" />

              <div className="space-y-2.5 pt-1">
                <Skeleton className="h-3 w-full animate-none rounded-md border-border/40 bg-muted/60" />
                <Skeleton className="h-3 w-11/12 animate-none rounded-md border-border/40 bg-muted/45" />
                <Skeleton className="h-3 w-4/5 animate-none rounded-md border-border/40 bg-muted/45" />
                <Skeleton className="h-3 w-2/3 animate-none rounded-md border-border/40 bg-muted/40" />
              </div>
            </section>
          ))}
        </article>
      </div>

      {/* Scroll indicator rail */}
      <div className="pointer-events-auto absolute top-1/2 right-3 z-30 -translate-y-1/2 sm:right-6">
        <div className="flex h-[320px] items-center sm:h-[380px]">
          <ScrollIndicator
            sections={DEMO_SECTIONS}
            scrollRef={scrollContainerRef}
            className="h-full"
          />
        </div>
      </div>
    </div>
  )
}

export default ScrollIndicatorDemo
