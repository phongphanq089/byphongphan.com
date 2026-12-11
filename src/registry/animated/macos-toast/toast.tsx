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

function createMacToastApi(defaultToasterId?: string) {
  const api = {
    show: (options: MacToastOptions): string => {
      if (!options.silent) {
        playMacToastSound(options.soundType ?? options.variant ?? "default")
      }

      const { id, toasterId, duration = 8500, ...rest } = options
      const cardProps = { ...rest }
      delete cardProps.silent
      delete cardProps.soundType

      return upsertCustomToast(
        (toastId, stackMeta = {}) => (
          <MacOSToastCard toastId={toastId} {...cardProps} {...stackMeta} />
        ),
        { id, toasterId: toasterId ?? defaultToasterId, duration }
      )
    },

    custom: (
      render: MacToastRenderFn,
      options?: MacToastCustomOptions
    ): string =>
      upsertCustomToast(render, {
        ...options,
        toasterId: options?.toasterId ?? defaultToasterId,
      }),

    success: (title: ReactNode, options: ShortcutOptions = {}): string =>
      api.show({ ...options, title, variant: "success" }),

    error: (title: ReactNode, options: ShortcutOptions = {}): string =>
      api.show({ ...options, title, variant: "error" }),

    warning: (title: ReactNode, options: ShortcutOptions = {}): string =>
      api.show({ ...options, title, variant: "warning" }),

    info: (title: ReactNode, options: ShortcutOptions = {}): string =>
      api.show({ ...options, title, variant: "info" }),

    loading: (title: ReactNode, options: ShortcutOptions = {}): string =>
      api.show({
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
      const targetToasterId =
        messages.toasterId ?? messages.loading.toasterId ?? defaultToasterId
      const id = api.show({
        ...messages.loading,
        toasterId: targetToasterId,
        variant: "loading",
        duration: Infinity,
      })

      try {
        const result =
          typeof promiseOrFn === "function"
            ? await promiseOrFn()
            : await promiseOrFn
        const successStep = resolveStep(messages.success, result)
        api.show({
          ...successStep,
          id,
          toasterId: successStep.toasterId ?? targetToasterId,
          variant: "success",
          duration: messages.duration ?? 7500,
        })
        return result
      } catch (error) {
        const errorStep = resolveStep(messages.error, error as TError)
        api.show({
          ...errorStep,
          id,
          toasterId: errorStep.toasterId ?? targetToasterId,
          variant: "error",
          duration: messages.duration ?? 7500,
        })
        return undefined
      }
    },

    dismiss: (id?: string, toasterId?: string): void =>
      dismissToast(id, toasterId ?? defaultToasterId),

    playSound: playMacToastSound,
    setSoundEnabled: setMacToastSoundEnabled,
    isSoundEnabled: isMacToastSoundEnabled,
  }

  return api
}

/**
 * Imperative API for triggering and updating macOS-style glass notifications.
 */
export const macToast = {
  ...createMacToastApi(),
  /** Create a scoped API pre-bound to a specific `<MacOSToaster toasterId="..." />`. */
  scoped: (toasterId: string) => createMacToastApi(toasterId),
}
