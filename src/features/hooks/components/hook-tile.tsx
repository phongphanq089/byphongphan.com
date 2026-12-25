import { Link } from "@tanstack/react-router"
import { ArrowUpRight, Check, Copy } from "lucide-react"
import { useState } from "react"

import { playClickSound, playHoverSound } from "@/shared/lib/client/sound/sound"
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

import type { HookItem } from "../types"

const CATEGORY_TAG_MAP: Record<string, string> = {
  "ui-interaction": "UI",
  browser: "BROWSER",
  utilities: "UTILITY",
  state: "STATE",
  performance: "PERF",
}

export interface HookTileProps {
  hook: HookItem
  /** 0-based position in the hooks list (rendered as a zero-padded index) */
  index: number
  className?: string
}

/**
 * Monochrome card item for the /ui React Hooks grid, matching ComponentCard
 * while preserving the hook index, name, description, and category tag.
 */
export function HookTile({ hook, index, className }: HookTileProps) {
  const [copied, setCopied] = useState(false)
  const posthog = usePostHog()
  const categoryLabel =
    CATEGORY_TAG_MAP[hook.category] ?? hook.category.toUpperCase()

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hook.name)
      posthog?.capture("hook_name_copied", {
        hook_category: hook.category,
        hook_slug: hook.slug,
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
        "group relative flex h-full w-full flex-col overflow-hidden rounded-lg p-0 transition-colors duration-200",
        "border border-border bg-background hover:border-foreground/30",
        "focus-within:ring-2 focus-within:ring-primary/50",
        className
      )}
      contentClassName="h-full flex-col justify-between"
    >
      <Link
        to="/ui/$collection/$slug"
        params={{ collection: hook.category, slug: hook.slug }}
        onMouseEnter={() => playHoverSound()}
        onClick={() => playClickSound()}
        className="flex h-full w-full flex-col justify-between gap-4 p-4 focus:outline-none sm:p-5"
      >
        {/* Top metadata row: index, category tag, optional badge, copy & arrow */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground/60 tabular-nums transition-colors group-hover:text-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[9.5px] tracking-wider text-muted-foreground transition-colors group-hover:border-foreground/25 group-hover:text-foreground">
              {categoryLabel}
            </span>
            {hook.isNew ? (
              <Badge
                variant="default"
                size="xs"
                shape="rounded"
                className="h-4.5 border-transparent bg-primary px-1.5 text-[9px] font-semibold tracking-wider text-primary-foreground uppercase"
              >
                New
              </Badge>
            ) : hook.isUpdated ? (
              <Badge
                variant="outline"
                className="h-4.5 gap-1 rounded border-border bg-secondary/80 px-1.5 text-[9px] font-semibold tracking-wider text-foreground/85 uppercase"
              >
                Updated
              </Badge>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleCopy}
                  className="size-6 border border-border/60 bg-muted/40 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:border-pp-primary/50 hover:bg-pp-primary/10 hover:text-pp-primary active:scale-95"
                  aria-label="Copy hook name"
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
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pp-primary"
            />
          </div>
        </div>

        {/* Content body: hook name + description (no schematic) */}
        <div className="flex flex-col gap-1.5">
          <h3 className="line-clamp-1 font-mono text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-pp-primary sm:text-[15px]">
            {hook.name}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {hook.description}
          </p>
        </div>
      </Link>
    </BorderGlow>
  )
}
