import * as React from "react"

import type {
  RulerWheelActivationMode,
  RulerWheelCurve,
  RulerWheelSide,
  RulerWheelSoundProfile,
} from "./types"

export interface RegisteredRulerWheelItem {
  value: string
  disabled: boolean
  element: HTMLElement
}

export type ScaleUpdater = (rotPos: number, velocity: number) => void
export type FocusUpdater = (velocity: number) => void

export interface RulerWheelContextValue {
  rulerSide: RulerWheelSide
  curve: RulerWheelCurve
  radius: number
  arcStepDeg: number
  activeOffset: number
  itemSpacing: number
  visibleRange: number
  subTicksPerItem: number
  infinite: boolean
  snap: boolean
  activationMode: RulerWheelActivationMode
  soundProfile: RulerWheelSoundProfile
  muted: boolean
  activeIndex: number
  activeValue: string | undefined
  initialValue: string | undefined
  itemCount: number
  scrollToIndex: (index: number) => void
  scrollToValue: (value: string) => void
  next: () => void
  prev: () => void
  setMuted: (muted: boolean) => void
  toggleMute: () => void
  hasDraggedRef: React.RefObject<boolean>
  lastDragReleaseTimeRef: React.RefObject<number>
  registerItem: (
    value: string,
    element: HTMLElement | null,
    disabled?: boolean
  ) => () => void
  getItemIndex: (value: string) => number
  registerScaleUpdater: (updater: ScaleUpdater | null) => void
  registerFocusUpdater: (updater: FocusUpdater | null) => void
  activateItem: (
    value: string,
    index: number,
    event: React.SyntheticEvent | KeyboardEvent
  ) => void
  handlePointerDown: (e: React.PointerEvent<HTMLDivElement>) => void
  handlePointerMove: (e: React.PointerEvent<HTMLDivElement>) => void
  handlePointerUp: (e: React.PointerEvent<HTMLDivElement>) => void
  handleWheel: (e: WheelEvent) => void
  handleKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void
}

export const RulerWheelContext =
  React.createContext<RulerWheelContextValue | null>(null)

export interface RulerWheelListSSRContextValue {
  initialValues: string[]
  initialActiveIndex: number
}

export const RulerWheelListSSRContext =
  React.createContext<RulerWheelListSSRContextValue | null>(null)

export function useRulerWheel(): RulerWheelContextValue {
  const ctx = React.useContext(RulerWheelContext)
  if (!ctx) {
    throw new Error(
      "RulerWheel components must be rendered inside <RulerWheelRoot>."
    )
  }
  return ctx
}
