import type { ReactNode } from "react"

export type MacToastVariant =
  "default" | "success" | "error" | "warning" | "info" | "loading"

export type MacToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"

export type MacToastMaterial = "frosted" | "solid"

export type MacToastTheme = "auto" | "light" | "dark"

export type MacToastSoundType =
  "default" | "success" | "error" | "warning" | "info" | "loading" | "airdrop"

export interface MacToastAction {
  label: string
  onClick?: () => void
  /** Keep the toast open after clicking the action button. */
  keepOpen?: boolean
}

export interface MacToastReplyConfig {
  buttonLabel?: string
  placeholder?: string
  onSend?: (message: string) => void
}

export interface MacToastOptions {
  id?: string
  toasterId?: string
  title: ReactNode
  description?: ReactNode
  variant?: MacToastVariant
  timestamp?: string
  subtitle?: string
  icon?: ReactNode
  action?: MacToastAction
  cancel?: Omit<MacToastAction, "keepOpen">
  expandableContent?: ReactNode
  expandLabel?: string
  collapseLabel?: string
  replyConfig?: MacToastReplyConfig
  /** Progress percentage from 0 to 100. */
  progress?: number
  progressLabel?: string
  progressCompleteLabel?: string
  duration?: number
  silent?: boolean
  soundType?: MacToastSoundType
}

export interface MacToastStackMeta {
  stackIndex: number
  stackExpanded: boolean
  totalToasts: number
  frontHeight: number
  position: MacToastPosition
  theme: MacToastTheme
  material: MacToastMaterial
}

export type MacToastRenderFn = (
  id: string,
  meta?: Partial<MacToastStackMeta>
) => ReactNode

export interface MacToastRecord {
  id: string
  toasterId: string
  render: MacToastRenderFn
  duration: number
  remainingMs: number
  lastResumedAt: number | null
  createdAt: number
  updatedAt: number
  entering: boolean
  dismissing: boolean
}

export interface MacToastCustomOptions {
  id?: string
  toasterId?: string
  duration?: number
}

export type MacToastPromiseStep = Omit<
  MacToastOptions,
  "id" | "variant" | "duration"
>

export interface MacToastPromiseMessages<TData = unknown, TError = unknown> {
  toasterId?: string
  loading: MacToastPromiseStep
  success: MacToastPromiseStep | ((data: TData) => MacToastPromiseStep)
  error: MacToastPromiseStep | ((error: TError) => MacToastPromiseStep)
  duration?: number
}

export interface MacToastCardProps
  extends
    Omit<MacToastOptions, "id" | "duration" | "silent" | "soundType">,
    Partial<MacToastStackMeta> {
  toastId: string
  className?: string
}

export interface MacToasterProps {
  /** Scope this toaster to notifications matching the same `toasterId`. @default "default" */
  toasterId?: string
  position?: MacToastPosition
  expandByDefault?: boolean
  theme?: MacToastTheme
  material?: MacToastMaterial
  maxVisible?: number
  soundEnabled?: boolean
  /** Render the toaster into `document.body` via a React Portal to escape parent stacking contexts. @default true */
  portal?: boolean
  ariaLabel?: string
  className?: string
}
