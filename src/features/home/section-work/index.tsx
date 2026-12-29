import { ArrowUpRightIcon } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"

import { CATALOG_COUNTS } from "@/shared/config/footer-catalog"
import { cn } from "@/shared/lib/utils"

export interface SectionWorkProps {
  className?: string
}

export interface WorkItem {
  index: string
  title: string
  href: string
  external?: boolean
  image: string
  imageAlt: string
  description: string
  tags: readonly string[]
}

const WORK_ITEMS: readonly WorkItem[] = [
  {
    index: "01",
    title: "byphongphan UI Studio",
    href: "/ui",
    image: "/og-ui-card.webp",
    imageAlt: "byphongphan UI Studio component registry preview",
    description:
      "Open-source shadcn-compatible registry of tactile craft components, layout blocks, React hooks, and MCP CLI install.",
    tags: [
      "UI REGISTRY",
      `${CATALOG_COUNTS.components}+ ITEMS`,
      `${CATALOG_COUNTS.hooks}+ HOOKS`,
      "MCP",
    ],
  },
]

function WorkCard({ item, className }: { item: WorkItem; className?: string }) {
  const isExternal = item.external ?? /^https?:\/\//i.test(item.href)

  const content = (
    <>
      {/* Preview Frame */}
      <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border bg-muted/30">
        <img
          src={item.image}
          alt={item.imageAlt}
          width={800}
          height={420}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="home-card-title text-foreground">{item.title}</h3>

          <div className="flex shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[11px] tracking-widest text-foreground/70 tabular-nums">
            <span>{item.index}</span>
            <ArrowUpRightIcon
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
              weight="bold"
            />
          </div>
        </div>

        <p className="home-body text-foreground/78">{item.description}</p>

        {/* Bottom: Metadata Tags */}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
          {item.tags.map((tag, tagIdx) => (
            <span
              key={tag}
              className={cn(
                "inline-flex h-5 items-center rounded-sm border border-border px-2 font-mono text-[10.5px] font-medium tracking-wider uppercase",
                tagIdx === 0
                  ? "bg-muted/50 text-foreground/90"
                  : "bg-transparent text-foreground/75"
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </>
  )

  const sharedClassName = cn(
    "group relative flex h-full flex-col gap-4 p-5 transition-colors hover:bg-muted/[0.15]",
    className
  )

  if (isExternal) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={sharedClassName}
      >
        {content}
      </a>
    )
  }

  return (
    <Link to={item.href} className={sharedClassName}>
      {content}
    </Link>
  )
}

function EmptyWorkSlot({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "hidden h-full min-h-[240px] w-full flex-col items-center justify-center gap-1.5 bg-muted/[0.12] p-6 text-center select-none @[470px]:flex",
        className
      )}
    >
      <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-muted-foreground/70 uppercase">
        More coming soon
      </span>
      <p className="max-w-56 text-xs text-muted-foreground/60">
        Additional projects are being crafted.
      </p>
    </div>
  )
}

export function SectionWork({ className }: SectionWorkProps) {
  const hasOddCount = WORK_ITEMS.length % 2 === 1
  const totalSlots = WORK_ITEMS.length + (hasOddCount ? 1 : 0)

  return (
    <section
      id="work"
      className={cn("relative border-b border-border", className)}
    >
      {/* Band 1: Section Header (flush to container edges) */}
      <div className="space-y-2 border-b border-border px-5 py-5">
        <h2 className="home-section-title text-foreground">Selected work</h2>
        <p className="home-section-desc max-w-xl">
          Products, open-source UI systems, and developer tools crafted for the
          modern web.
        </p>
      </div>

      {/* Band 2: Flush 2-Column Architectural Grid */}
      <div className="grid grid-cols-1 divide-y divide-border @[470px]:grid-cols-2 @[470px]:divide-y-0">
        {WORK_ITEMS.map((item, idx) => (
          <WorkCard
            key={item.title}
            item={item}
            className={cn(
              idx % 2 === 0 && "@[470px]:border-r @[470px]:border-border",
              idx < totalSlots - 2 && "@[470px]:border-b @[470px]:border-border"
            )}
          />
        ))}

        {hasOddCount ? <EmptyWorkSlot /> : null}
      </div>
    </section>
  )
}

export default SectionWork
