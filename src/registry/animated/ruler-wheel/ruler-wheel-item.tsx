import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"
import * as React from "react"
import { useEffect, useRef } from "react"

import { useRulerWheel } from "./context"
import type {
  RulerWheelItemCodeProps,
  RulerWheelItemContentProps,
  RulerWheelItemMediaProps,
  RulerWheelItemMetaProps,
  RulerWheelItemProps,
  RulerWheelListProps,
} from "./types"

export function RulerWheelList({
  className,
  render,
  children,
  ...props
}: RulerWheelListProps): React.ReactElement {
  const defaultProps = {
    children,
    className: cn("relative h-full w-full", className),
    "data-slot": "ruler-wheel-list",
    role: "listbox",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function RulerWheelItem({
  value,
  disabled = false,
  preventDefaultNavigation = false,
  onSelect,
  onClick,
  render,
  className,
  children,
  ...props
}: RulerWheelItemProps): React.ReactElement {
  const {
    rulerSide,
    activeValue,
    activationMode,
    hasDraggedRef,
    lastDragReleaseTimeRef,
    registerItem,
    getItemIndex,
    scrollToIndex,
    activateItem,
  } = useRulerWheel()

  const itemRef = useRef<HTMLElement>(null)

  useEffect(() => {
    return registerItem(value, itemRef.current, disabled)
  }, [value, disabled, registerItem])

  const isActive = activeValue === value
  const isRight = rulerSide === "right"

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    const timeSinceDrag = performance.now() - lastDragReleaseTimeRef.current
    if (hasDraggedRef.current || timeSinceDrag < 90) {
      e.preventDefault()
      e.stopPropagation()
      return
    }

    if (disabled) {
      e.preventDefault()
      return
    }

    const index = getItemIndex(value)
    if (index === -1) return

    if (activationMode === "center-first" && !isActive) {
      e.preventDefault()
      scrollToIndex(index)
      return
    }

    const isModifiedClick =
      e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1
    if (preventDefaultNavigation && !isModifiedClick) {
      e.preventDefault()
    }

    activateItem(value, index, e)
    onSelect?.(value, index, e)
    onClick?.(e as React.MouseEvent<HTMLButtonElement>)
  }

  const defaultProps = {
    children,
    draggable: false,
    "aria-disabled": disabled || undefined,
    "aria-selected": isActive,
    "data-active": isActive ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-slot": "ruler-wheel-item",
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
    onClick: handleClick,
    className: cn(
      "group absolute top-1/2 flex min-h-9 max-w-[calc(100%-3rem)] items-center gap-2.5 rounded-md px-1 py-1 whitespace-nowrap no-underline transition-colors will-change-transform outline-none",
      "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:min-h-11",
      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
      disabled ? "pointer-events-none opacity-40" : "cursor-pointer",
      isRight
        ? "right-10 origin-right flex-row-reverse text-right"
        : "left-10 origin-left flex-row text-left",
      className
    ),
  }

  return useRender({
    defaultTagName: "button",
    ref: itemRef,
    props: mergeProps<"button">(defaultProps, props),
    render,
  })
}

export function RulerWheelItemCode({
  className,
  ...props
}: RulerWheelItemCodeProps): React.ReactElement {
  return (
    <span
      data-slot="ruler-wheel-item-code"
      className={cn(
        "shrink-0 font-mono text-[11px] tracking-widest whitespace-nowrap text-muted-foreground tabular-nums transition-colors",
        "group-data-active:font-semibold group-data-active:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export function RulerWheelItemMedia({
  className,
  ...props
}: RulerWheelItemMediaProps): React.ReactElement {
  return (
    <div
      data-slot="ruler-wheel-item-media"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-all duration-150",
        "group-hover:border-foreground/25 group-hover:text-foreground",
        "group-data-active:border-primary group-data-active:bg-primary group-data-active:text-primary-foreground group-data-active:shadow-sm",
        "[&_svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

export function RulerWheelItemContent({
  title,
  description,
  className,
  children,
  ...props
}: RulerWheelItemContentProps): React.ReactElement {
  return (
    <div
      data-slot="ruler-wheel-item-content"
      className={cn("flex min-w-0 flex-1 flex-col overflow-hidden", className)}
      {...props}
    >
      {children ?? (
        <>
          {title ? (
            <span className="truncate text-[15px] font-medium tracking-[-0.015em] text-muted-foreground/70 transition-colors duration-150 group-hover:text-foreground/85 group-data-active:text-foreground sm:text-base">
              {title}
            </span>
          ) : null}
          {description ? (
            <span className="truncate text-xs text-muted-foreground/60 transition-colors group-data-active:text-muted-foreground">
              {description}
            </span>
          ) : null}
        </>
      )}
    </div>
  )
}

export function RulerWheelItemMeta({
  className,
  ...props
}: RulerWheelItemMetaProps): React.ReactElement {
  return (
    <span
      data-slot="ruler-wheel-item-meta"
      className={cn(
        "shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums opacity-0 transition-opacity duration-150 group-data-active:opacity-100",
        className
      )}
      {...props}
    />
  )
}
