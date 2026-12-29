import { type ReactNode, useId } from "react"

import { cn } from "@/shared/lib/utils"

export interface EditorialBlueprintBannerProps {
  /** Monospace uppercase eyebrow label inside the top-left cutout */
  eyebrow: string
  /** Optional secondary mono metadata (e.g. "35 items", "12 articles") */
  meta?: ReactNode
  /** Display headline rendered over the crisp pixel-dither strip */
  title: string
  /** Supporting description rendered in the staggered bottom-left cutout */
  description: string
  /** Optional right-side CTA cutout (e.g. capsule button) */
  action?: ReactNode
  /** Proportion preset: "wide" for full-width pages (/ui), "editorial" for centered column (/blog, /resources) */
  density?: "wide" | "editorial"
  className?: string
}

/**
 * Architectural stepped blueprint banner with dual-density dashed grid,
 * crisp 4×4 pixel-dither headline strip, and open top-left hairline cutouts.
 * Shared across UI Studio, Blog, and Resources.
 */
export function EditorialBlueprintBanner({
  eyebrow,
  meta,
  title,
  description,
  action,
  density = "editorial",
  className,
}: EditorialBlueprintBannerProps) {
  const uid = useId().replace(/:/g, "")
  const coarseGridId = `ebb-coarse-${uid}`
  const fineGridId = `ebb-fine-${uid}`
  const ditherId = `ebb-dither-${uid}`

  const isWide = density === "wide"

  return (
    <header
      className={cn(
        "relative overflow-hidden border-b border-border/50 bg-background",
        className
      )}
    >
      {/* Dual-density dashed blueprint grid: coarse upper bay, finer lower bay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-foreground"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={coarseGridId}
            width="64"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeDasharray="2 3"
              opacity="0.1"
            />
          </pattern>
          <pattern
            id={fineGridId}
            width="64"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 0 L 64 0 M 32 0 L 32 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.65"
              strokeDasharray="2 3"
              opacity="0.08"
            />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill={`url(#${coarseGridId})`} />
        <rect
          x="0"
          y="52%"
          width="100%"
          height="48%"
          fill={`url(#${fineGridId})`}
        />
      </svg>

      {/* Stepped architectural layout snapped to the grid */}
      <div
        className={cn(
          "relative z-10 flex flex-col pb-0",
          isWide ? "px-6 pt-8 sm:px-14 sm:pt-11" : "px-5 pt-7 sm:px-8 sm:pt-9"
        )}
      >
        {/* Row 1: Open top-left hairline eyebrow cutout */}
        <div className="inline-flex w-fit items-center gap-3 border-t border-l border-foreground/[0.15] bg-background px-4 py-2.5 sm:py-3">
          <span className="font-mono text-[11px] font-normal tracking-[0.18em] text-foreground/85 uppercase">
            {eyebrow}
          </span>
          {meta ? (
            <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground/65 uppercase tabular-nums">
              {meta}
            </span>
          ) : null}
        </div>

        {/* Row 2: Borderless crisp pixel-dither headline strip */}
        <div className="relative w-fit max-w-full px-3.5 py-2.5 sm:px-5 sm:py-3">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full text-foreground"
            shapeRendering="crispEdges"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id={ditherId}
                width="4"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <rect
                  x="0"
                  y="0"
                  width="1"
                  height="1"
                  fill="currentColor"
                  opacity="0.34"
                />
                <rect
                  x="2"
                  y="2"
                  width="1"
                  height="1"
                  fill="currentColor"
                  opacity="0.22"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${ditherId})`} />
          </svg>

          <h1
            className={cn(
              "relative z-10 font-normal tracking-[-0.035em] text-foreground",
              isWide
                ? "text-3xl sm:text-[44px] sm:leading-[1.08]"
                : "text-2xl sm:text-[34px] sm:leading-[1.12]"
            )}
          >
            {title}
          </h1>
        </div>

        {/* Row 3: Staggered flush-bottom cutout bays (top+left hairlines only) */}
        <div
          className={cn(
            "flex flex-col items-stretch justify-between gap-5 sm:flex-row sm:items-end",
            isWide ? "mt-7 sm:mt-9 sm:ml-14" : "mt-6 sm:mt-7 sm:ml-8",
            !action && (isWide ? "-mr-6 sm:-mr-14" : "-mr-5 sm:-mr-8")
          )}
        >
          <div
            className={cn(
              "border-t border-l border-foreground/[0.15] bg-background",
              action
                ? isWide
                  ? "max-w-[540px] px-6 py-5 sm:px-7 sm:py-6"
                  : "max-w-[520px] px-5 py-4 sm:px-6 sm:py-5"
                : isWide
                  ? "w-full px-6 py-5 sm:px-7 sm:py-6"
                  : "w-full px-5 py-4 sm:px-6 sm:py-5"
            )}
          >
            <p className="max-w-[60ch] text-[14px] leading-[1.6] font-medium text-foreground/90 sm:text-[15px]">
              {description}
            </p>
          </div>

          {action ? (
            <div className="flex shrink-0 items-center justify-start border-t border-l border-foreground/[0.15] bg-background px-6 py-5 sm:justify-center sm:px-9 sm:py-7">
              {action}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
