import { Link } from "@tanstack/react-router"

import { cn } from "@/shared/lib/utils"
import TextBurnNeon from "@/shared/ui/animation/text-burn-neon"

export interface SectionWritingProps {
  className?: string
}

interface WritingItem {
  index: string
  badge: string
  title: string
  href: string
}

const WRITING_ITEMS: readonly WritingItem[] = [
  {
    index: "01",
    badge: "SOON",
    title: "/blog — Engineering Notes & Thoughts",
    href: "/blog",
  },
  {
    index: "02",
    badge: "SOON",
    title: "/resources — Curated Developer Library",
    href: "/resources",
  },
]

export function SectionWriting({ className }: SectionWritingProps) {
  return (
    <section
      id="writing"
      className={cn("relative border-b border-border", className)}
    >
      {/* Band 1: Section Header (flush to container edges) */}
      <div className="space-y-2 border-b border-border px-5 py-5">
        <h2 className="home-section-title text-foreground">
          <TextBurnNeon>WRITING / RESOURCES</TextBurnNeon>
        </h2>
        <p className="home-section-desc max-w-xl">
          Notes on frontend craft, shaders, and hand-picked libraries.
        </p>
      </div>

      {/* Band 2: Editorial List */}
      <div className="px-5 py-5">
        <div className="space-y-3 border-l border-border pl-4">
          {WRITING_ITEMS.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group flex flex-wrap items-center gap-2.5 text-[15px] font-medium text-foreground/90 transition-colors hover:text-foreground sm:text-base"
            >
              <span className="inline-flex h-5 items-center rounded-full border border-border bg-muted/40 px-2 font-mono text-[10.5px] font-semibold tracking-wider text-foreground/80 uppercase">
                {item.badge}
              </span>
              <span className="underline-offset-4 group-hover:underline">
                {item.title}
              </span>
              <sup className="font-mono text-[11px] text-foreground/70 tabular-nums">
                {item.index}
              </sup>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SectionWriting
