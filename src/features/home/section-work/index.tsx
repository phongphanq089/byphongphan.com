import {
  AnchorSimpleIcon,
  ArrowUpRightIcon,
  LayoutIcon,
  SquaresFourIcon,
  TerminalWindowIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { BLOCK_CATEGORIES } from "@/features/blocks/blocks-data"
import { SHOWCASE_ITEMS } from "@/features/home/section-components/showcase-data"
import { HOOKS_DATA } from "@/features/hooks"
import { cn } from "@/shared/lib/utils"
import TextBurnNeon from "@/shared/ui/animation/text-burn-neon"

export interface SectionWorkProps {
  className?: string
}

export interface WorkItem {
  index: string
  title: string
  href: string
  external?: boolean
  description: string
  icon: ReactNode
  tags: readonly string[]
}

const WORK_ITEMS: readonly WorkItem[] = [
  {
    index: "01",
    title: "/components",
    href: "/ui/craft",
    description:
      "Tactile UI primitives, glass controls, spotlights, and text motion built for high-craft apps.",
    icon: <SquaresFourIcon className="size-6" weight="duotone" />,
    tags: ["UI LIBRARY", `${SHOWCASE_ITEMS.length}+ ITEMS`],
  },
  {
    index: "02",
    title: "/blocks",
    href: "/ui/blocks",
    description:
      "Production blueprints across Marketing, Auth, 404 Physics, E-Commerce, and Applications.",
    icon: <LayoutIcon className="size-6" weight="duotone" />,
    tags: ["BLUEPRINTS", `${BLOCK_CATEGORIES.length} CATEGORIES`],
  },
  {
    index: "03",
    title: "/hooks",
    href: "/ui/hooks",
    description:
      "Composable React hooks for UI interactions, browser APIs, state history, and performance.",
    icon: <AnchorSimpleIcon className="size-6" weight="duotone" />,
    tags: ["REACT", `${HOOKS_DATA.length}+ HOOKS`],
  },
  {
    index: "04",
    title: "/mcp",
    href: "/mcp",
    description:
      "Install any @byphongphan component or hook directly from your AI coding agent or CLI.",
    icon: <TerminalWindowIcon className="size-6" weight="duotone" />,
    tags: ["AI AGENT", "REGISTRY"],
  },
]

function WorkCard({ item, className }: { item: WorkItem; className?: string }) {
  const isExternal = item.external ?? /^https?:\/\//i.test(item.href)

  const content = (
    <>
      {/* Top: Larger Icon Badge + Index & Arrow */}
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-foreground">
          {item.icon}
        </span>

        <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-muted-foreground">
          <span>{item.index}</span>
          <ArrowUpRightIcon
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
            weight="bold"
          />
        </div>
      </div>

      {/* Middle: Title & Description */}
      <div className="space-y-1.5">
        <h3 className="text-xl tracking-tight text-foreground sm:text-2xl">
          {item.title}
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
          {item.description}
        </p>
      </div>

      {/* Bottom: Metadata Tags */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {item.tags.map((tag, tagIdx) => (
          <span
            key={tag}
            className={cn(
              "inline-flex h-5 items-center rounded-md border border-border px-2 font-mono text-[9.5px] font-medium tracking-wider uppercase",
              tagIdx === 0
                ? "bg-muted/50 text-foreground/85"
                : "bg-transparent text-muted-foreground"
            )}
          >
            {tag}
          </span>
        ))}
      </div>
    </>
  )

  const sharedClassName = cn(
    "group relative flex flex-col justify-between gap-5 p-5",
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

export function SectionWork({ className }: SectionWorkProps) {
  return (
    <section
      id="work"
      className={cn("relative border-b border-border", className)}
    >
      {/* Band 1: Section Header (flush to container edges) */}
      <div className="space-y-2 border-b border-border px-5 py-5">
        <h2 className="text-xs font-bold tracking-[0.2em] text-foreground uppercase">
          <TextBurnNeon>SELECTED WORK</TextBurnNeon>
        </h2>
        <p className="fluid-lead max-w-xl font-medium tracking-[-0.01em] text-muted-foreground">
          Products, open-source UI systems, and developer tools crafted for the
          modern web.
        </p>
      </div>

      {/* Band 2: Flush 2x2 Architectural Grid */}
      <div className="grid grid-cols-1 divide-y divide-border @[470px]:grid-cols-2 @[470px]:divide-y-0">
        {WORK_ITEMS.map((item, idx) => (
          <WorkCard
            key={item.title}
            item={item}
            className={cn(
              idx % 2 === 0 && "@[470px]:border-r @[470px]:border-border",
              idx < 2 && "@[470px]:border-b @[470px]:border-border"
            )}
          />
        ))}
      </div>
    </section>
  )
}

export default SectionWork
