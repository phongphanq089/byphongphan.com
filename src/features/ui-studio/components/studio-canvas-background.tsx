import { forwardRef, type HTMLAttributes, type ReactNode, useId } from "react"

import { cn } from "@/shared/lib/utils"
import { NoiseTexture } from "@/shared/ui/system/noise-texture"

export interface StudioCanvasBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  /** Toggle an optional subtle noise texture layer */
  showGrid?: boolean
  /** Render a recessed dashed architectural grid behind narrowed viewport frames */
  showDashedGrid?: boolean
  /** @deprecated Chromatic arc bands have been removed in favor of a clean flat `bg-muted` canvas */
  showArcBands?: boolean
}

/**
 * Clean flat studio stage surface using the neutral semantic `bg-muted` token
 * with an optional fine matte `NoiseTexture` layer and recessed dashed grid.
 */
const StudioCanvasBackground = forwardRef<
  HTMLDivElement,
  StudioCanvasBackgroundProps
>(
  (
    { children, className, showGrid = false, showDashedGrid = false, ...props },
    ref
  ) => {
    const patternId = useId()

    return (
      <div
        ref={ref}
        data-slot="studio-canvas-background"
        className={cn(
          "relative isolate overflow-hidden transition-colors duration-300",
          showDashedGrid ? "bg-muted/40 dark:bg-[#121212]" : "bg-background",
          className
        )}
        {...props}
      >
        {showGrid ? <NoiseTexture /> : null}

        {showDashedGrid ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full text-foreground/[0.08] dark:text-foreground/[0.09]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id={patternId}
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        ) : null}

        {children}
      </div>
    )
  }
)

StudioCanvasBackground.displayName = "StudioCanvasBackground"

export { StudioCanvasBackground }
