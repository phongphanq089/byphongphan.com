import { Link } from "@tanstack/react-router"
import { ArrowUpRight, Check, Copy } from "lucide-react"
import { useState } from "react"

import { posthogInteractionLogger } from "@/shared/lib/client/posthog-logger"
import { cn } from "@/shared/lib/utils"
import { usePostHog } from "@/shared/providers/posthog-provider"
import { Badge } from "@/shared/ui/core/badge"
import { BorderGlow } from "@/shared/ui/core/border-glow"
import { Button } from "@/shared/ui/core/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { SchematicWrapper } from "@/shared/ui/system/schematic-wrapper"

import type { ComponentItem } from "../types"
import { RenderSchematic } from "./schematics"

interface ComponentCardProps {
  component: ComponentItem
}

export function ComponentCard({ component }: ComponentCardProps) {
  const [copied, setCopied] = useState(false)
  const posthog = usePostHog()

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (navigator.clipboard) {
      navigator.clipboard.writeText(component.name)
      posthog?.capture("component_name_copied", {
        component_category: component.category,
        component_slug: component.slug,
      })
      posthogInteractionLogger.componentNameCopied(posthog, {
        component_category: component.category,
        component_slug: component.slug,
      })
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <BorderGlow
      borderRadius={10}
      edgeSensitivity={20}
      glowRadius={28}
      glowIntensity={0}
      colors={[
        "color-mix(in srgb, var(--p-fg) 42%, transparent)",
        "color-mix(in srgb, var(--p-fg) 22%, transparent)",
        "color-mix(in srgb, var(--p-fg) 32%, transparent)",
      ]}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-lg p-0 transition-all duration-300",
        "border border-border/80 bg-card/90 backdrop-blur-xl hover:border-foreground/25",
        "shadow-xs hover:shadow-lg",
        "focus-within:ring-2 focus-within:ring-primary/50"
      )}
      contentClassName="h-full flex-col justify-between"
    >
      <Link
        to="/ui/$collection/$slug"
        params={{ collection: component.category, slug: component.slug }}
        className="flex h-full w-full flex-col justify-between p-4 focus:outline-none sm:p-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            {component.count !== undefined && (
              <span className="flex size-5 items-center justify-center rounded-md bg-secondary text-[10px] font-bold text-secondary-foreground">
                {component.count}
              </span>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <h3 className="line-clamp-1 text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-pp-primary sm:text-base">
                  {component.name}
                </h3>
              </TooltipTrigger>
              <TooltipContent>{component.name}</TooltipContent>
            </Tooltip>
            {component.isNew ? (
              <Badge
                variant="default"
                size="xs"
                shape="rounded"
                className="h-4.5 border-transparent bg-primary px-1.5 text-[9px] font-semibold tracking-wider text-primary-foreground uppercase shadow-[0_0_8px_var(--pp-primary-glow)]"
              >
                New
              </Badge>
            ) : component.isUpdated ? (
              <Badge
                variant="outline"
                className="h-4.5 gap-1 rounded border-border bg-secondary/80 px-1.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase"
              >
                Updated
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleCopy}
                  className="size-6 border border-border/60 bg-muted/40 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:border-pp-primary/50 hover:bg-pp-primary/10 hover:text-pp-primary active:scale-95"
                  aria-label="Copy component name"
                >
                  {copied ? (
                    <Check className="size-3 text-pp-primary" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={4} className="text-[10px]">
                {copied ? "Copied name!" : "Copy name"}
              </TooltipContent>
            </Tooltip>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pp-primary" />
          </div>
        </div>
        <div className="relative flex min-h-[200px] w-full items-center justify-center overflow-hidden rounded-sm border border-border/60 bg-background/80 p-2 transition-colors group-hover:border-border sm:min-h-[220px]">
          <div className="pointer-events-none absolute inset-0 bg-radial from-foreground/[0.04] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="relative z-10 flex w-full items-center justify-center transition-transform duration-300 will-change-transform group-hover:scale-[1.02]">
            <SchematicWrapper
              specsLabel={`p16 - r4 - ${component.category}`}
              paddingPx={14}
            >
              <RenderSchematic type={component.schematicType} />
            </SchematicWrapper>
          </div>
        </div>
      </Link>
    </BorderGlow>
  )
}
