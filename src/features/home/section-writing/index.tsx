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
        <h2 className="text-xs font-bold tracking-[0.2em] text-foreground uppercase">
          <TextBurnNeon>WRITING / RESOURCES</TextBurnNeon>
        </h2>
        <p className="max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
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
              className="group flex flex-wrap items-center gap-2.5 text-sm font-medium text-foreground/90 transition-colors hover:text-foreground sm:text-base"
            >
              <span className="inline-flex h-5 items-center rounded-full border border-border bg-muted/40 px-2 font-mono text-[9.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                {item.badge}
              </span>
              <span className="underline-offset-4 group-hover:underline">
                {item.title}
              </span>
              <sup className="font-mono text-[10px] text-muted-foreground tabular-nums">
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
