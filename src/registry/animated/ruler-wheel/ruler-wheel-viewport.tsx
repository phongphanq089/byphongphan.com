import { cn } from "cn"
import * as React from "react"
import { useEffect, useRef } from "react"

import { useRulerWheel } from "./context"
import type { RulerWheelViewportProps } from "./types"

export function RulerWheelViewport({
  className,
  fadeEdges = true,
  style,
  children,
  ...props
}: RulerWheelViewportProps): React.ReactElement {
  const {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    handleKeyDown,
  } = useRulerWheel()

  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = viewportRef.current
    if (!node) return
    node.addEventListener("wheel", handleWheel, { passive: false })
    return () => {
      node.removeEventListener("wheel", handleWheel)
    }
  }, [handleWheel])

  const maskStyle: React.CSSProperties | undefined = fadeEdges
    ? {
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
      }
    : undefined

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      data-slot="ruler-wheel-viewport"
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "relative h-full w-full cursor-grab touch-pan-x overflow-hidden outline-none select-none active:cursor-grabbing",
        "rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
        className
      )}
      style={{
        ...maskStyle,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
}
