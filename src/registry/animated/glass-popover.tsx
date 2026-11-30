import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import type * as React from "react"
import { createContext, useContext } from "react"

import { cn } from "cn"

import {
  type GlassPopupFrom,
  type GlassPopupOpening,
  GlassPopupAnchor,
  GlassPopupContext,
  GlassPopupSurface,
  OVER_CENTER,
  OVER_EDGE,
  spellLabel,
  useGlassPopup,
} from "./liquid-glass/glass-popup"

export type { GlassPopupFrom, GlassPopupOpening }
export type GlassPopoverOpening = GlassPopupOpening

export const GlassPopoverCreateHandle: typeof PopoverPrimitive.createHandle =
  PopoverPrimitive.createHandle

const GlassPopoverOpeningContext = createContext<GlassPopupOpening>("morph")

const OVER = {
  center: OVER_CENTER,
  edge: OVER_EDGE,
} as const

export type GlassPopoverProps = PopoverPrimitive.Root.Props & {
  /** Opening physics preset: "morph" (default), "stretch", or "grow". */
  opening?: GlassPopupOpening
  /** With opening="morph", direction the surface arrives from. @default "bottom" */
  from?: GlassPopupFrom
  /** Keep popup width aligned to the trigger width. @default false */
  matchWidth?: boolean
}

/**
 * Liquid Glass Popover built natively on `@base-ui/react/popover` and the
 * shared WebGL2 SDF liquid-glass engine (`liquid-glass/glass-popup`).
 */
export function GlassPopover({
  opening = "morph",
  from = "bottom",
  matchWidth = false,
  ...props
}: GlassPopoverProps): React.ReactElement {
  const popup = useGlassPopup({ matchWidth, opening, from })

  return (
    <GlassPopoverOpeningContext.Provider value={opening}>
      <GlassPopupContext.Provider value={popup}>
        <PopoverPrimitive.Root data-slot="glass-popover" {...props} />
      </GlassPopupContext.Provider>
    </GlassPopoverOpeningContext.Provider>
  )
}

export type GlassPopoverTriggerProps = PopoverPrimitive.Trigger.Props & {
  size?: "sm" | "default" | "lg"
  /** Override the opening mode inherited from GlassPopover. */
  opening?: GlassPopupOpening
}

export function GlassPopoverTrigger({
  className,
  size = "default",
  opening,
  children,
  ...props
}: GlassPopoverTriggerProps): React.ReactElement {
  const popup = useContext(GlassPopupContext)
  const inheritedOpening = useContext(GlassPopoverOpeningContext)
  const resolvedOpening = opening ?? inheritedOpening

  return (
    <PopoverPrimitive.Trigger
      data-slot="glass-popover-trigger"
      data-glass-host=""
      data-size={size}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 font-medium whitespace-nowrap text-neutral-900 outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "data-[size=default]:h-11 data-[size=default]:text-[15px] data-[size=lg]:h-12 data-[size=lg]:text-[15px] data-[size=sm]:h-9 data-[size=sm]:px-4 data-[size=sm]:text-sm",
        "dark:border-white/15 dark:bg-white/10 dark:text-white",
        "data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {popup && <GlassPopupAnchor popup={popup} />}
      <span className="inline-flex items-center gap-[inherit]">
        {resolvedOpening === "morph" ? spellLabel(children) : children}
      </span>
    </PopoverPrimitive.Trigger>
  )
}

export type GlassPopoverContentProps = PopoverPrimitive.Popup.Props & {
  portalProps?: PopoverPrimitive.Portal.Props
  side?: PopoverPrimitive.Positioner.Props["side"]
  align?: PopoverPrimitive.Positioner.Props["align"]
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"]
  anchor?: PopoverPrimitive.Positioner.Props["anchor"]
  /**
   * Where a morphing popover lies over its trigger:
   * - `"center"` (default): centered over the trigger.
   * - `"edge"`: anchored flush to the trigger's edge.
   */
  over?: "center" | "edge"
  /** Override the opening mode inherited from GlassPopover. */
  opening?: GlassPopupOpening
}

export function GlassPopoverContent({
  children,
  className,
  over = "center",
  side = "bottom",
  align = "center",
  sideOffset,
  alignOffset = 0,
  anchor,
  portalProps,
  opening,
  ...props
}: GlassPopoverContentProps): React.ReactElement {
  const popup = useContext(GlassPopupContext)
  const inheritedOpening = useContext(GlassPopoverOpeningContext)
  const resolvedOpening = opening ?? inheritedOpening

  const resolvedSide =
    resolvedOpening === "morph" && over === "center" ? "bottom" : side
  const resolvedSideOffset =
    sideOffset ??
    (resolvedOpening === "morph" ? 0 : resolvedOpening === "grow" ? 8 : 12)

  return (
    <PopoverPrimitive.Portal {...portalProps}>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50 outline-none"
        data-slot="glass-popover-positioner"
        side={resolvedSide}
        sideOffset={resolvedSideOffset}
      >
        <PopoverPrimitive.Popup
          data-slot="glass-popover-content"
          data-glass-popup=""
          data-glass-skip=""
          className={cn(
            "group/glass relative w-72 max-w-[calc(100vw-1rem)] rounded-[26px] p-4 text-[15px] text-neutral-900 outline-none",
            "data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
            resolvedOpening === "morph" &&
              sideOffset === undefined &&
              OVER[over],
            className
          )}
          {...props}
        >
          {popup && <GlassPopupSurface popup={popup} />}
          {/* Nested controls inside the popover must not bind to this popover's anchor. */}
          <GlassPopupContext.Provider value={null}>
            <div data-glass-list="" className="flex flex-col gap-3">
              {children}
            </div>
          </GlassPopupContext.Provider>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

export function GlassPopoverTitle({
  className,
  ...props
}: PopoverPrimitive.Title.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Title
      data-slot="glass-popover-title"
      className={cn("px-1 text-base font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

export function GlassPopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Description
      data-slot="glass-popover-description"
      className={cn("-mt-2 px-1 text-sm leading-relaxed opacity-70", className)}
      {...props}
    />
  )
}

export type GlassPopoverCloseProps = PopoverPrimitive.Close.Props & {
  /** `"quiet"`: soft tinted button; `"solid"`: high-contrast primary action. */
  variant?: "quiet" | "solid"
}

export function GlassPopoverClose({
  variant = "quiet",
  className,
  ...props
}: GlassPopoverCloseProps): React.ReactElement {
  const look =
    variant === "solid"
      ? "bg-neutral-900 text-white hover:bg-neutral-800 group-data-[glass-tone=dark]/glass:bg-white group-data-[glass-tone=dark]/glass:text-neutral-900 group-data-[glass-tone=dark]/glass:hover:bg-neutral-200"
      : "bg-current/10 hover:bg-current/15"

  return (
    <PopoverPrimitive.Close
      data-slot="glass-popover-close"
      data-glass-pick=""
      className={cn(
        "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-[background-color,scale] duration-150 outline-none select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97]",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        look,
        className
      )}
      {...props}
    />
  )
}

export { GlassPopoverContent as GlassPopoverPopup, PopoverPrimitive }
export default GlassPopover
