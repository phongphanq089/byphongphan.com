import type { MotionValue } from "motion/react"
import type * as React from "react"

export type OverflowRailSnap = "none" | "start" | "center"

export type OverflowRailSpringPreset = "crisp" | "silky" | "bouncy"

export type OverflowRailFadeSide = "both" | "left" | "right" | "none"

export type OverflowRailNavPlacement = "overlay" | "inline"

export type OverflowRailNavVariant = "outline" | "ghost" | "solid"

export type OverflowRailNavSize = "sm" | "md"

export interface OverflowRailMetrics {
  scrollLeft: number
  maxScroll: number
  progress: number
  canScrollPrev: boolean
  canScrollNext: boolean
  currentPage: number
  totalPages: number
}

export interface OverflowRailScrollOptions {
  immediate?: boolean
  velocity?: number
}

export interface OverflowRailHandle {
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (targetX: number, options?: OverflowRailScrollOptions) => void
  scrollToItem: (index: number, options?: OverflowRailScrollOptions) => void
  getMetrics: () => OverflowRailMetrics
}

export interface OverflowRailContextValue {
  viewportRef: React.RefObject<HTMLDivElement | null>
  trackRef: React.RefObject<HTMLDivElement | null>
  canScrollPrev: boolean
  canScrollNext: boolean
  isDragging: boolean
  setIsDragging: React.Dispatch<React.SetStateAction<boolean>>
  isAnimating: boolean
  currentPage: number
  totalPages: number
  scrollProgress: MotionValue<number>
  overscrollX: MotionValue<number>
  drag: boolean
  wheelScroll: boolean
  snap: OverflowRailSnap
  rubberBand: boolean
  reducedMotion: boolean
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (targetX: number, options?: OverflowRailScrollOptions) => void
  scrollToItem: (index: number, options?: OverflowRailScrollOptions) => void
  stopAnimation: () => void
  updateMetrics: () => void
  scheduleMetricsUpdate: () => void
  invalidateSnapCache: () => void
  findSnapTarget: (rawX: number, direction?: -1 | 0 | 1) => number
  onClickGuardTrigger?: () => void
  registerFadeConfig: (side: OverflowRailFadeSide, size: number) => void
}

export interface OverflowRailProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<OverflowRailHandle>
  drag?: boolean
  wheelScroll?: boolean
  snap?: OverflowRailSnap
  rubberBand?: boolean
  step?: number
  springPreset?: OverflowRailSpringPreset
  onProgressChange?: (progress: number) => void
  onClickGuardTrigger?: () => void
}

export interface OverflowRailHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface OverflowRailContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface OverflowRailViewportProps extends React.HTMLAttributes<HTMLDivElement> {
  fade?: OverflowRailFadeSide
  fadeSize?: number
  trackClassName?: string
  trackStyle?: React.CSSProperties
}

export interface OverflowRailItemProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface OverflowRailNavButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  placement?: OverflowRailNavPlacement
  variant?: OverflowRailNavVariant
  size?: OverflowRailNavSize
  hideWhenDisabled?: boolean
  hideOnTouch?: boolean
}

export interface OverflowRailControlsProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface OverflowRailFadeProps {
  side?: Exclude<OverflowRailFadeSide, "none">
  size?: number | string
  className?: string
}

export interface OverflowRailProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  barClassName?: string
}

export interface OverflowRailCounterProps extends React.HTMLAttributes<HTMLSpanElement> {}
