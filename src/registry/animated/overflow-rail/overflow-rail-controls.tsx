import { ChevronLeft, ChevronRight } from "lucide-react"
import { AnimatePresence, motion, useSpring } from "motion/react"

import { cn } from "@/shared/lib/utils"

import { useOverflowRail } from "./context"
import { SPRING_BUTTON, SPRING_INLINE_COLLAPSE } from "./physics"
import type {
  OverflowRailControlsProps,
  OverflowRailCounterProps,
  OverflowRailFadeProps,
  OverflowRailNavButtonProps,
  OverflowRailNavSize,
  OverflowRailNavVariant,
  OverflowRailProgressProps,
} from "./types"

const NAV_SIZE_MAP: Record<
  OverflowRailNavSize,
  { px: number; boxClass: string; iconClass: string; strokeWidth: number }
> = {
  sm: {
    px: 28,
    boxClass: "size-7",
    iconClass: "size-3.5",
    strokeWidth: 2,
  },
  md: {
    px: 32,
    boxClass: "size-8",
    iconClass: "size-4",
    strokeWidth: 1.85,
  },
}

const NAV_VARIANT_CLASS: Record<OverflowRailNavVariant, string> = {
  outline: cn(
    "rounded-md border border-border bg-card text-foreground shadow-xs",
    "hover:bg-accent hover:text-accent-foreground",
    "disabled:pointer-events-none disabled:opacity-25"
  ),
  ghost: cn(
    "rounded-md border-0 bg-transparent shadow-none",
    "text-muted-foreground hover:bg-accent hover:text-foreground",
    "disabled:pointer-events-none disabled:opacity-20"
  ),
  solid: cn(
    "rounded-md border border-primary bg-primary text-primary-foreground shadow-xs",
    "hover:bg-primary/90",
    "disabled:pointer-events-none disabled:opacity-25"
  ),
}

function OverflowRailNavButton({
  direction,
  placement = "overlay",
  variant = "outline",
  size = "md",
  hideWhenDisabled,
  hideOnTouch,
  className,
  children,
  onClick,
  ...props
}: OverflowRailNavButtonProps & { direction: "prev" | "next" }) {
  const {
    canScrollPrev,
    canScrollNext,
    scrollPrev,
    scrollNext,
    reducedMotion,
  } = useOverflowRail()

  const isPrev = direction === "prev"
  const canScroll = isPrev ? canScrollPrev : canScrollNext
  const triggerScroll = isPrev ? scrollPrev : scrollNext

  const shouldHide = hideWhenDisabled ?? placement === "overlay"
  const shouldHideOnTouch = hideOnTouch ?? placement === "overlay"
  const visible = !shouldHide || canScroll

  const sizeSpec = NAV_SIZE_MAP[size] ?? NAV_SIZE_MAP.md
  const isInline = placement === "inline"
  const slideOffset = isPrev ? -6 : 6

  const initialAnim = reducedMotion
    ? { opacity: 0 }
    : isInline
      ? { opacity: 0, width: 0, scale: 0.72 }
      : { opacity: 0, scale: 0.84, x: slideOffset }

  const enterAnim = isInline
    ? { opacity: 1, width: sizeSpec.px, scale: 1 }
    : { opacity: 1, scale: 1, x: 0 }

  const exitAnim = reducedMotion
    ? { opacity: 0 }
    : isInline
      ? { opacity: 0, width: 0, scale: 0.72 }
      : { opacity: 0, scale: 0.84, x: slideOffset }

  const Icon = isPrev ? ChevronLeft : ChevronRight

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.button
          key={`overflow-rail-${direction}-${placement}`}
          type="button"
          aria-label={isPrev ? "Scroll left" : "Scroll right"}
          disabled={!canScroll}
          onClick={(e) => {
            triggerScroll()
            onClick?.(e)
          }}
          initial={shouldHide ? initialAnim : false}
          animate={shouldHide ? enterAnim : undefined}
          exit={shouldHide ? exitAnim : undefined}
          whileTap={reducedMotion || !canScroll ? undefined : { scale: 0.92 }}
          transition={
            reducedMotion
              ? { duration: 0.1 }
              : isInline
                ? SPRING_INLINE_COLLAPSE
                : SPRING_BUTTON
          }
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center justify-center transition-colors duration-150 outline-none select-none",
            "focus-visible:ring-2 focus-visible:ring-ring/50",
            sizeSpec.boxClass,
            NAV_VARIANT_CLASS[variant] ?? NAV_VARIANT_CLASS.outline,
            isInline &&
              "relative after:absolute after:-inset-2 after:content-[''] [@media(pointer:fine)]:after:hidden",
            shouldHideOnTouch &&
              "[@media(hover:none)_and_(pointer:coarse)]:hidden",
            placement === "overlay" &&
              (isPrev
                ? "absolute top-1/2 left-1.5 z-20 -translate-y-1/2"
                : "absolute top-1/2 right-1.5 z-20 -translate-y-1/2"),
            className
          )}
          {...(props as Record<string, unknown>)}
        >
          {children ?? (
            <Icon
              className={cn(sizeSpec.iconClass, "shrink-0")}
              strokeWidth={sizeSpec.strokeWidth}
            />
          )}
        </motion.button>
      )}
    </AnimatePresence>
  )
}

export function OverflowRailPrevious(props: OverflowRailNavButtonProps) {
  return <OverflowRailNavButton direction="prev" {...props} />
}

export function OverflowRailNext(props: OverflowRailNavButtonProps) {
  return <OverflowRailNavButton direction="next" {...props} />
}

export function OverflowRailControls({
  className,
  ...props
}: OverflowRailControlsProps) {
  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export function OverflowRailFade({
  side = "both",
  size = 32,
  className,
}: OverflowRailFadeProps) {
  const { canScrollPrev, canScrollNext } = useOverflowRail()
  const widthStyle = typeof size === "number" ? `${size}px` : size

  return (
    <>
      {(side === "both" || side === "left") && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: canScrollPrev ? 1 : 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          style={{
            width: widthStyle,
            background:
              "linear-gradient(to right, var(--rail-surface, var(--card)) 0%, color-mix(in srgb, var(--rail-surface, var(--card)) 78%, transparent) 55%, transparent 100%)",
          }}
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 z-10",
            className
          )}
        />
      )}

      {(side === "both" || side === "right") && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: canScrollNext ? 1 : 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          style={{
            width: widthStyle,
            background:
              "linear-gradient(to left, var(--rail-surface, var(--card)) 0%, color-mix(in srgb, var(--rail-surface, var(--card)) 78%, transparent) 55%, transparent 100%)",
          }}
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 z-10",
            className
          )}
        />
      )}
    </>
  )
}

export function OverflowRailProgress({
  className,
  barClassName,
  ...props
}: OverflowRailProgressProps) {
  const { scrollProgress, totalPages } = useOverflowRail()
  const smoothScaleX = useSpring(scrollProgress, {
    stiffness: 320,
    damping: 32,
    mass: 0.25,
  })

  if (totalPages <= 1) return null

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-1 w-full overflow-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    >
      <motion.div
        style={{ scaleX: smoothScaleX, transformOrigin: "0% 50%" }}
        className={cn("h-full w-full rounded-full bg-foreground", barClassName)}
      />
    </div>
  )
}

export function OverflowRailCounter({
  className,
  ...props
}: OverflowRailCounterProps) {
  const { currentPage, totalPages } = useOverflowRail()

  return (
    <span
      aria-live="polite"
      className={cn(
        "shrink-0 font-mono text-[11px] tracking-tight whitespace-nowrap text-muted-foreground tabular-nums",
        className
      )}
      {...props}
    >
      {String(currentPage).padStart(2, "0")} /{" "}
      {String(totalPages).padStart(2, "0")}
    </span>
  )
}
