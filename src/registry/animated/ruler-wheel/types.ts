import type { useRender } from "@base-ui/react/use-render"
import type * as React from "react"

export type RulerWheelSoundProfile = "knob" | "wheel" | "camera" | false
export type RulerWheelSide = "right" | "left"
export type RulerWheelCurve = "curved" | "flat"
export type RulerWheelActivationMode = "instant" | "center-first"
export type RulerWheelSoundPulseType = "major" | "sub" | "select"

export interface RulerWheelHandle {
  scrollToIndex: (index: number) => void
  scrollToValue: (value: string) => void
  next: () => void
  prev: () => void
  getActiveIndex: () => number
  getActiveValue: () => string | undefined
}

export interface RulerWheelRootProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "defaultValue" | "onSelect"
> {
  ref?: React.Ref<RulerWheelHandle>
  value?: string
  defaultValue?: string
  defaultIndex?: number
  onValueChange?: (value: string, index: number) => void
  onSelect?: (
    value: string,
    index: number,
    event: React.SyntheticEvent | KeyboardEvent
  ) => void
  onSoundPulse?: (type: RulerWheelSoundPulseType, intensity: number) => void
  rulerSide?: RulerWheelSide
  curve?: RulerWheelCurve
  radius?: number
  arcStepDeg?: number
  activeOffset?: number
  itemSpacing?: number
  visibleRange?: number
  subTicksPerItem?: number
  scrollSpeed?: number
  dragSpeed?: number
  snap?: boolean
  infinite?: boolean
  activationMode?: RulerWheelActivationMode
  sound?: RulerWheelSoundProfile
  haptics?: boolean
  volume?: number
  playSubTickSound?: boolean
}

export interface RulerWheelViewportProps extends React.ComponentPropsWithoutRef<"div"> {
  fadeEdges?: boolean
}

export interface RulerWheelScaleProps extends React.ComponentPropsWithoutRef<"div"> {
  showSpine?: boolean
}

export interface RulerWheelFocusIndicatorProps extends React.ComponentPropsWithoutRef<"div"> {
  variant?: "needle" | "bracket" | "chevron"
}

export interface RulerWheelListProps extends useRender.ComponentProps<"div"> {}

export interface RulerWheelItemProps extends Omit<
  useRender.ComponentProps<"button">,
  "value" | "onSelect"
> {
  value: string
  disabled?: boolean
  preventDefaultNavigation?: boolean
  onSelect?: (
    value: string,
    index: number,
    event: React.SyntheticEvent | KeyboardEvent
  ) => void
}

export type RulerWheelItemCodeProps = React.ComponentPropsWithoutRef<"span">

export type RulerWheelItemMediaProps = React.ComponentPropsWithoutRef<"div">

export interface RulerWheelItemContentProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  title?: React.ReactNode
  description?: React.ReactNode
}

export type RulerWheelItemMetaProps = React.ComponentPropsWithoutRef<"span">

export type RulerWheelControlButtonProps =
  React.ComponentPropsWithoutRef<"button">

export interface RulerWheelReadoutProps extends React.ComponentPropsWithoutRef<"div"> {
  showMuteToggle?: boolean
}
