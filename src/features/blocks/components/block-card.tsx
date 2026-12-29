import { Link } from "@tanstack/react-router"
import { ArrowUpRight } from "lucide-react"

import { RenderBlockSchematic } from "@/registry/schematics"
import { cn } from "@/shared/lib/utils"
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameFooter,
  CardFrameHeader,
  CardFrameTitle,
} from "@/shared/ui/core/card"

import type { BlockItem } from "../types"

interface BlockCardProps {
  block: BlockItem
}

export function BlockCard({ block }: BlockCardProps) {
  return (
    <CardFrame
      className={cn(
        "group h-full w-full transition-colors duration-200",
        "focus-within:ring-2 focus-within:ring-primary/50 hover:border-foreground/30"
      )}
    >
      <CardFrameHeader className="flex flex-row items-center justify-between gap-2 px-2.5 py-2.5">
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <span className="size-1.5 rounded-full bg-foreground/25" />
            <span className="size-1.5 rounded-full bg-foreground/25" />
            <span className="size-1.5 rounded-full bg-foreground/25" />
          </div>
          <span className="rounded border border-border bg-background/80 px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-secondary-foreground uppercase">
            {block.category}
          </span>
        </div>

        <CardFrameAction className="flex items-center gap-1.5">
          {block.isNew ? (
            <span className="flex items-center rounded border border-primary bg-primary px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-primary-foreground uppercase">
              New
            </span>
          ) : block.isUpdated ? (
            <span className="flex items-center rounded border border-border bg-background/80 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase">
              Updated
            </span>
          ) : null}
          {block.isPro && (
            <span className="flex items-center rounded border border-border bg-background/80 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase">
              Pro
            </span>
          )}
          <Link
            to="/ui/$collection/$slug"
            params={{ collection: block.category, slug: block.slug }}
            aria-label={`Open ${block.title}`}
            className="flex size-5.5 items-center justify-center rounded border border-border bg-background/80 text-foreground transition-all duration-200 group-hover:border-primary/40 group-hover:bg-primary group-hover:text-primary-foreground focus:outline-none"
          >
            <ArrowUpRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </CardFrameAction>
      </CardFrameHeader>

      <Card
        render={
          <Link
            to="/ui/$collection/$slug"
            params={{ collection: block.category, slug: block.slug }}
          />
        }
        className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-xl border-border/80 bg-background p-3.5 transition-colors group-hover:border-border focus:outline-none sm:aspect-[16/9] sm:p-4"
      >
        <div className="pointer-events-none absolute inset-0 bg-radial from-foreground/[0.04] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="relative z-10 my-auto flex w-full items-center justify-center py-2">
          <RenderBlockSchematic
            type={block.schematicType || block.slug}
            title={block.title}
          />
        </div>
        <div className="relative z-10 flex items-center justify-between border-t border-border/50 pt-1.5 text-[8px] text-muted-foreground/65">
          <span className="font-mono">{block.slug}</span>
          <span className="text-[7px] tracking-widest uppercase">
            Interactive Block
          </span>
        </div>
      </Card>

      <CardFrameFooter className="flex flex-1 flex-col justify-between gap-1 px-2.5 py-3">
        <Link
          to="/ui/$collection/$slug"
          params={{ collection: block.category, slug: block.slug }}
          className="flex flex-col gap-1 focus:outline-none"
        >
          <div className="flex items-center justify-between gap-2">
            <CardFrameTitle className="text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-[15px]">
              {block.title}
            </CardFrameTitle>
            <span className="text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-primary">
              Preview &rarr;
            </span>
          </div>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {block.description}
          </p>
        </Link>
      </CardFrameFooter>
    </CardFrame>
  )
}
