import { Link } from "@tanstack/react-router"
import { ArrowUpRight, Check, Copy } from "lucide-react"
import { useState } from "react"

import { posthogInteractionLogger } from "@/shared/lib/client/posthog-logger"
import { cn } from "@/shared/lib/utils"
import { usePostHog } from "@/shared/providers/posthog-provider"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameHeader,
  CardFrameTitle,
} from "@/shared/ui/core/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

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
    <CardFrame
      className={cn(
        "group h-full w-full pb-2 transition-colors duration-200",
        "focus-within:ring-2 focus-within:ring-primary/50 hover:border-foreground/30"
      )}
    >
      <CardFrameHeader className="flex flex-row items-center justify-between gap-2 px-2.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {component.count !== undefined && (
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-background/80 text-[10px] font-bold text-secondary-foreground ring-1 ring-border/60">
              {component.count}
            </span>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <CardFrameTitle
                render={
                  <Link
                    to="/ui/$collection/$slug"
                    params={{
                      collection: component.category,
                      slug: component.slug,
                    }}
                    className="line-clamp-1 text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-pp-primary focus:outline-none sm:text-[15px]"
                  />
                }
              >
                {component.name}
              </CardFrameTitle>
            </TooltipTrigger>
            <TooltipContent>{component.name}</TooltipContent>
          </Tooltip>

          {component.isNew ? (
            <Badge
              variant="default"
              size="xs"
              shape="rounded"
              className="h-4.5 shrink-0 border-transparent bg-primary px-1.5 text-[9px] font-semibold tracking-wider text-primary-foreground uppercase"
            >
              New
            </Badge>
          ) : component.isUpdated ? (
            <Badge
              variant="outline"
              className="h-4.5 shrink-0 gap-1 rounded border-border bg-background/80 px-1.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase"
            >
              Updated
            </Badge>
          ) : null}
        </div>

        <CardFrameAction className="flex shrink-0 items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleCopy}
                className="size-6 border border-border/60 bg-background/80 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:border-pp-primary/50 hover:bg-pp-primary/10 hover:text-pp-primary active:scale-95"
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

          <Link
            to="/ui/$collection/$slug"
            params={{ collection: component.category, slug: component.slug }}
            aria-label={`Open ${component.name}`}
            className="inline-flex items-center justify-center rounded-sm text-muted-foreground/60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pp-primary focus:outline-none"
          >
            <ArrowUpRight className="size-4 shrink-0" />
          </Link>
        </CardFrameAction>
      </CardFrameHeader>

      <Card
        render={
          <Link
            to="/ui/$collection/$slug"
            params={{ collection: component.category, slug: component.slug }}
          />
        }
        className="flex min-h-[176px] w-full flex-1 items-center justify-center overflow-hidden rounded-xl border-border/80 bg-background p-5 transition-colors group-hover:border-border focus:outline-none sm:min-h-[192px]"
      >
        <RenderSchematic type={component.schematicType} />
      </Card>
    </CardFrame>
  )
}
