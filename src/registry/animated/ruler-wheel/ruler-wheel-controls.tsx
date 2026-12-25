import { cn } from "cn"
import { ChevronDown, ChevronUp, Volume2, VolumeX } from "lucide-react"
import * as React from "react"

import { Button } from "@/registry/ui/button"

import { useRulerWheel } from "./context"
import type {
  RulerWheelControlButtonProps,
  RulerWheelReadoutProps,
} from "./types"

export function RulerWheelPrevious({
  className,
  onClick,
  children,
  ...props
}: RulerWheelControlButtonProps): React.ReactElement {
  const { prev, activeIndex, infinite } = useRulerWheel()
  const isDisabled = !infinite && activeIndex <= 0

  return (
    <Button
      aria-label="Previous item"
      className={cn(className)}
      data-slot="ruler-wheel-previous"
      disabled={isDisabled}
      onClick={(e) => {
        prev()
        onClick?.(e)
      }}
      size="icon-sm"
      variant="outline"
      {...props}
    >
      {children ?? <ChevronUp />}
    </Button>
  )
}

export function RulerWheelNext({
  className,
  onClick,
  children,
  ...props
}: RulerWheelControlButtonProps): React.ReactElement {
  const { next, activeIndex, itemCount, infinite } = useRulerWheel()
  const isDisabled = !infinite && itemCount > 0 && activeIndex >= itemCount - 1

  return (
    <Button
      aria-label="Next item"
      className={cn(className)}
      data-slot="ruler-wheel-next"
      disabled={isDisabled}
      onClick={(e) => {
        next()
        onClick?.(e)
      }}
      size="icon-sm"
      variant="outline"
      {...props}
    >
      {children ?? <ChevronDown />}
    </Button>
  )
}

export function RulerWheelReadout({
  className,
  showMuteToggle = true,
  children,
  ...props
}: RulerWheelReadoutProps): React.ReactElement {
  const { activeIndex, itemCount, muted, toggleMute, soundProfile } =
    useRulerWheel()

  return (
    <div
      data-slot="ruler-wheel-readout"
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-1.5 text-xs",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <span className="font-semibold text-foreground">
          {String(activeIndex + 1).padStart(2, "0")}
        </span>
        <span>/</span>
        <span>{String(Math.max(itemCount, 1)).padStart(2, "0")}</span>
        {children}
      </div>

      {showMuteToggle && soundProfile !== false ? (
        <Button
          aria-label={muted ? "Unmute tactile sound" : "Mute tactile sound"}
          onClick={toggleMute}
          size="icon-xs"
          variant="ghost"
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </Button>
      ) : null}
    </div>
  )
}
