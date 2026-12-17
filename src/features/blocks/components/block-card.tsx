import { Link } from "@tanstack/react-router"
import { ArrowUpRight } from "lucide-react"

import { RenderBlockSchematic } from "@/registry/schematics"
import { cn } from "@/shared/lib/utils"
import { SpotlightCard } from "@/shared/ui/core/spotlight-card"
import { SchematicWrapper } from "@/shared/ui/system/schematic-wrapper"

import type { BlockItem } from "../types"

interface BlockCardProps {
  block: BlockItem
}

export function BlockCard({ block }: BlockCardProps) {
  return (
    <SpotlightCard
      enableTilt
      spotlightSize={320}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-xl p-0 transition-all duration-300",
        "border border-border/80 bg-card/90 backdrop-blur-xl hover:border-foreground/25",
        "hover:shadow-xl",
        "focus-within:ring-2 focus-within:ring-primary/50"
      )}
      contentClassName="h-full flex-col justify-between"
    >
      <Link
        to="/ui/$collection/$slug"
        params={{ collection: block.category, slug: block.slug }}
        className="flex h-full w-full flex-col justify-between p-4 focus:outline-none sm:p-5"
      >
        <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-lg border border-border/60 bg-background/85 p-3.5 transition-colors group-hover:border-border sm:aspect-[16/9] sm:p-4">
          <div className="pointer-events-none absolute inset-0 bg-radial from-foreground/[0.04] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="relative z-20 flex items-center justify-between gap-2">
            {/* Left: Window dots + Category chip */}
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 sm:flex">
                <span className="size-1.5 rounded-full bg-foreground/25" />
                <span className="size-1.5 rounded-full bg-foreground/25" />
                <span className="size-1.5 rounded-full bg-foreground/25" />
              </div>
              <span className="rounded border border-border bg-secondary/80 px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-secondary-foreground uppercase">
                {block.category}
              </span>
            </div>

            {/* Right: New/Updated/Pro Badge & Arrow */}
            <div className="flex items-center gap-1.5">
              {block.isNew ? (
                <span className="flex items-center rounded border border-primary bg-primary px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-primary-foreground uppercase">
                  New
                </span>
              ) : block.isUpdated ? (
                <span className="flex items-center rounded border border-border bg-secondary/80 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase">
                  Updated
                </span>
              ) : null}
              {block.isPro && (
                <span className="flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase">
                  Pro
                </span>
              )}
              <div className="flex size-5.5 items-center justify-center rounded border border-border bg-secondary/70 text-foreground transition-all duration-200 group-hover:border-primary/40 group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>

          {/* Center: Block Visual Preview Mockup */}
          <div className="relative z-10 my-auto flex h-full w-full flex-col items-center justify-center py-1 transition-transform duration-300 will-change-transform group-hover:scale-[1.02]">
            <SchematicWrapper
              specsLabel={`p16 - r8 - ${block.category}`}
              paddingPx={14}
              className="max-w-full"
            >
              <RenderBlockSchematic
                type={block.schematicType || block.slug}
                title={block.title}
              />
            </SchematicWrapper>
          </div>
          <div className="relative z-10 flex items-center justify-between border-t border-border/50 pt-1.5 text-[8px] text-muted-foreground/65">
            <span className="font-mono">{block.slug}</span>
            <span className="text-[7px] tracking-widest uppercase">
              Interactive Block
            </span>
          </div>
        </div>

        {/* 2. Bottom Meta / Title & Description */}
        <div className="flex flex-col gap-1.5 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base">
              {block.title}
            </h3>
            <span className="text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-primary">
              Preview &rarr;
            </span>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {block.description}
          </p>
        </div>
      </Link>
    </SpotlightCard>
  )
}
