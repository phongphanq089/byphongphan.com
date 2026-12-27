import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"
import * as React from "react"
import { useContext, useEffect, useMemo, useRef } from "react"

import { RulerWheelListSSRContext, useRulerWheel } from "./context"
import { computeItemTransform, shortestDistance } from "./physics"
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
  const { initialValue } = useRulerWheel()

  const ssrLayout = useMemo(() => {
    const values: string[] = []
    React.Children.forEach(children, (child) => {
      if (React.isValidElement<{ value?: string }>(child)) {
        const val = child.props?.value
        if (typeof val === "string") {
          values.push(val)
        }
      }
    })
    const activeIdx =
      initialValue !== undefined ? values.indexOf(initialValue) : 0
    return {
      initialValues: values,
      initialActiveIndex: activeIdx >= 0 ? activeIdx : 0,
    }
  }, [children, initialValue])

  const defaultProps = {
    children: (
      <RulerWheelListSSRContext.Provider value={ssrLayout}>
        {children}
      </RulerWheelListSSRContext.Provider>
    ),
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
    curve,
    radius,
    arcStepDeg,
    activeOffset,
    itemSpacing,
    visibleRange,
    infinite,
    activeValue,
    initialValue,
    activationMode,
    hasDraggedRef,
    lastDragReleaseTimeRef,
    registerItem,
    getItemIndex,
    scrollToIndex,
    activateItem,
  } = useRulerWheel()
  const ssrLayout = useContext(RulerWheelListSSRContext)

  const itemRef = useRef<HTMLElement>(null)

  useEffect(() => {
    return registerItem(value, itemRef.current, disabled)
  }, [value, disabled, registerItem])

  const isActive =
    activeValue !== undefined ? activeValue === value : initialValue === value
  const isRight = rulerSide === "right"

  // Freeze initial SSR style once so every item renders already laid out along the
  // curve before hydration, without React overwriting rAF-driven DOM transforms.
  const initialStyleRef = useRef<React.CSSProperties | null>(null)
  if (!initialStyleRef.current) {
    const initialIdx = ssrLayout ? ssrLayout.initialValues.indexOf(value) : -1
    const count = ssrLayout?.initialValues.length ?? 0

    if (initialIdx !== -1 && count > 0 && ssrLayout) {
      const dist = shortestDistance(
        initialIdx - ssrLayout.initialActiveIndex,
        count,
        infinite
      )
      const computed = computeItemTransform({
        dist,
        rulerSide,
        curve,
        radius,
        arcStepDeg,
        activeOffset,
        itemSpacing,
        visibleRange,
      })

      initialStyleRef.current = computed.visible
        ? {
            visibility: "visible",
            pointerEvents: "auto",
            transform: computed.transform,
            opacity: computed.opacity,
          }
        : {
            visibility: "hidden",
            opacity: 0,
            pointerEvents: "none",
          }
    } else if (initialValue !== undefined && value === initialValue) {
      const computed = computeItemTransform({
        dist: 0,
        rulerSide,
        curve,
        radius,
        arcStepDeg,
        activeOffset,
        itemSpacing,
        visibleRange,
      })
      initialStyleRef.current = {
        visibility: "visible",
        pointerEvents: "auto",
        transform: computed.transform,
        opacity: computed.opacity,
      }
    } else {
      initialStyleRef.current = {
        visibility: "hidden",
        opacity: 0,
        pointerEvents: "none",
      }
    }
  }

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
    style: initialStyleRef.current,
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
    onClick: handleClick,
    className: cn(
      "group absolute top-1/2 flex min-h-11 max-w-[calc(100%-4.5rem)] items-center gap-3 rounded-md px-1.5 py-1.5 whitespace-nowrap no-underline transition-colors will-change-transform outline-none",
      "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:min-h-12",
      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
      disabled ? "pointer-events-none opacity-40" : "cursor-pointer",
      isRight
        ? "right-12 origin-right flex-row-reverse text-right"
        : "left-12 origin-left flex-row text-left",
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
        "shrink-0 font-mono text-xs font-medium tracking-[0.12em] whitespace-nowrap text-muted-foreground tabular-nums transition-colors sm:text-[13px]",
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
            <span className="truncate text-lg font-medium tracking-[-0.02em] text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-data-active:font-semibold group-data-active:text-foreground sm:text-xl">
              {title}
            </span>
          ) : null}
          {description ? (
            <span className="truncate text-xs text-muted-foreground/80 transition-colors group-data-active:text-muted-foreground sm:text-[13px]">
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
        "shrink-0 font-mono text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums opacity-40 transition-opacity duration-150 group-data-active:text-foreground/85 group-data-active:opacity-100 sm:text-[13px]",
        className
      )}
      {...props}
    />
  )
}
