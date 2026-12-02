import type { ReactNode } from "react"

import {
  isMacToastSoundEnabled,
  playMacToastSound,
  setMacToastSoundEnabled,
} from "./sound"
import { dismissToast, upsertCustomToast } from "./store"
import { MacOSToastCard } from "./toast-card"
import type {
  MacToastCustomOptions,
  MacToastOptions,
  MacToastPromiseMessages,
  MacToastPromiseStep,
  MacToastRenderFn,
} from "./types"

type ShortcutOptions = Omit<MacToastOptions, "title" | "variant">

function resolveStep<T>(
  step: MacToastPromiseStep | ((arg: T) => MacToastPromiseStep),
  arg: T
): MacToastPromiseStep {
  return typeof step === "function" ? step(arg) : step
}

/**
 * Imperative API for triggering and updating macOS-style glass notifications.
 */
export const macToast = {
  show: (options: MacToastOptions): string => {
    if (!options.silent) {
      playMacToastSound(options.soundType ?? options.variant ?? "default")
    }

    const { id, duration = 8500, ...rest } = options
    const cardProps = { ...rest }
    delete cardProps.silent
    delete cardProps.soundType

    return upsertCustomToast(
      (toastId, stackMeta = {}) => (
        <MacOSToastCard toastId={toastId} {...cardProps} {...stackMeta} />
      ),
      { id, duration }
    )
  },

  custom: (render: MacToastRenderFn, options?: MacToastCustomOptions): string =>
    upsertCustomToast(render, options),

  success: (title: ReactNode, options: ShortcutOptions = {}): string =>
    macToast.show({ ...options, title, variant: "success" }),

  error: (title: ReactNode, options: ShortcutOptions = {}): string =>
    macToast.show({ ...options, title, variant: "error" }),

  warning: (title: ReactNode, options: ShortcutOptions = {}): string =>
    macToast.show({ ...options, title, variant: "warning" }),

  info: (title: ReactNode, options: ShortcutOptions = {}): string =>
    macToast.show({ ...options, title, variant: "info" }),

  loading: (title: ReactNode, options: ShortcutOptions = {}): string =>
    macToast.show({
      ...options,
      title,
      variant: "loading",
      duration: options.duration ?? Infinity,
    }),

  /**
   * Transitions a loading notification in-place into a success or error state.
   * Returns `undefined` when the underlying promise rejects so fire-and-forget
   * UI triggers do not produce unhandled rejections.
   */
  promise: async <TData, TError = unknown>(
    promiseOrFn: Promise<TData> | (() => Promise<TData>),
    messages: MacToastPromiseMessages<TData, TError>
  ): Promise<TData | undefined> => {
    const id = macToast.show({
      ...messages.loading,
      variant: "loading",
      duration: Infinity,
    })

    try {
      const result =
        typeof promiseOrFn === "function"
          ? await promiseOrFn()
          : await promiseOrFn
      const successStep = resolveStep(messages.success, result)
      macToast.show({
        ...successStep,
        id,
        variant: "success",
        duration: messages.duration ?? 7500,
      })
      return result
    } catch (error) {
      const errorStep = resolveStep(messages.error, error as TError)
      macToast.show({
        ...errorStep,
        id,
        variant: "error",
        duration: messages.duration ?? 7500,
      })
      return undefined
    }
  },

  dismiss: (id?: string): void => dismissToast(id),

  playSound: playMacToastSound,
  setSoundEnabled: setMacToastSoundEnabled,
  isSoundEnabled: isMacToastSoundEnabled,
}
