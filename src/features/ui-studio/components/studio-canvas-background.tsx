import { forwardRef, type HTMLAttributes, type ReactNode } from "react"

import { cn } from "@/shared/lib/utils"
import { NoiseTexture } from "@/shared/ui/system/noise-texture"

export interface StudioCanvasBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  /** Toggle an optional subtle noise texture layer */
  showGrid?: boolean
  /** @deprecated Chromatic arc bands have been removed in favor of a clean flat `bg-muted` canvas */
  showArcBands?: boolean
}

/**
 * Clean flat studio stage surface using the neutral semantic `bg-muted` token
 * with an optional fine matte `NoiseTexture` layer.
 */
const StudioCanvasBackground = forwardRef<
  HTMLDivElement,
  StudioCanvasBackgroundProps
>(({ children, className, showGrid = false, ...props }, ref) => {
  return (
    <div
      ref={ref}
      data-slot="studio-canvas-background"
      className={cn(
        "relative isolate overflow-hidden bg-muted dark:bg-muted/65",
        className
      )}
      {...props}
    >
      {showGrid ? <NoiseTexture /> : null}

      {children}
    </div>
  )
})

StudioCanvasBackground.displayName = "StudioCanvasBackground"

export { StudioCanvasBackground }
