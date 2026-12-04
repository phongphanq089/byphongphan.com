import type {
  MacToastCustomOptions,
  MacToastRecord,
  MacToastRenderFn,
} from "./types"

const MAX_TOAST_HISTORY = 7
const DEFAULT_DURATION_MS = 8500
const DISMISS_ANIMATION_MS = 300
const EMPTY_TOASTS: MacToastRecord[] = []

let toastsState: MacToastRecord[] = []
let toastCounter = 1
let isPaused = false
let expirationTimer: ReturnType<typeof setTimeout> | null = null

const listeners = new Set<() => void>()
const dismissTimers = new Map<string, ReturnType<typeof setTimeout>>()

function emitChange(): void {
  listeners.forEach((listener) => listener())
}

function clearExpirationTimer(): void {
  if (expirationTimer !== null) {
    clearTimeout(expirationTimer)
    expirationTimer = null
  }
}

function clearPendingDismissTimer(id: string): void {
  const pending = dismissTimers.get(id)
  if (pending !== undefined) {
    clearTimeout(pending)
    dismissTimers.delete(id)
  }
}

function scheduleNextExpiration(): void {
  clearExpirationTimer()
  if (isPaused || typeof window === "undefined") return

  const now = Date.now()
  let nextDelay = Infinity

  for (const toast of toastsState) {
    if (toast.dismissing || !Number.isFinite(toast.duration)) continue
    const elapsed = toast.lastResumedAt !== null ? now - toast.lastResumedAt : 0
    const remaining = Math.max(0, toast.remainingMs - elapsed)
    if (remaining < nextDelay) {
      nextDelay = remaining
    }
  }

  if (!Number.isFinite(nextDelay)) return

  expirationTimer = setTimeout(() => {
    const firedAt = Date.now()
    const expiredIds: string[] = []

    for (const toast of toastsState) {
      if (toast.dismissing || !Number.isFinite(toast.duration)) continue
      const elapsed =
        toast.lastResumedAt !== null ? firedAt - toast.lastResumedAt : 0
      if (toast.remainingMs - elapsed <= 16) {
        expiredIds.push(toast.id)
      }
    }

    for (const id of expiredIds) {
      dismissToast(id)
    }

    scheduleNextExpiration()
  }, nextDelay)
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getToastsSnapshot(): MacToastRecord[] {
  return toastsState
}

export function getServerToastsSnapshot(): MacToastRecord[] {
  return EMPTY_TOASTS
}

export function upsertCustomToast(
  render: MacToastRenderFn,
  options: MacToastCustomOptions = {}
): string {
  const id = options.id ?? `mac-toast-${toastCounter++}`
  const now = Date.now()
  const duration = options.duration ?? DEFAULT_DURATION_MS
  const existingIndex = toastsState.findIndex((t) => t.id === id)

  // Cancel scheduled removal if an in-flight dismiss is replaced in place
  clearPendingDismissTimer(id)

  const record: MacToastRecord = {
    id,
    render,
    duration,
    remainingMs: duration,
    lastResumedAt: isPaused || !Number.isFinite(duration) ? null : now,
    createdAt: existingIndex > -1 ? toastsState[existingIndex].createdAt : now,
    updatedAt: now,
    entering: existingIndex === -1 && typeof window !== "undefined",
    dismissing: false,
  }

  if (existingIndex > -1) {
    toastsState = toastsState.map((item, idx) =>
      idx === existingIndex ? record : item
    )
  } else {
    toastsState = [record, ...toastsState].slice(0, MAX_TOAST_HISTORY)
  }

  emitChange()
  scheduleNextExpiration()

  if (existingIndex === -1 && typeof window !== "undefined") {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toastsState = toastsState.map((t) =>
          t.id === id ? { ...t, entering: false } : t
        )
        emitChange()
      })
    })
  }

  return id
}

export function dismissToast(id?: string): void {
  if (!id) {
    if (toastsState.length === 0) return

    clearExpirationTimer()
    const targetIds = toastsState.map((t) => t.id)

    toastsState = toastsState.map((t) => ({
      ...t,
      dismissing: true,
      lastResumedAt: null,
    }))
    emitChange()

    targetIds.forEach((targetId) => {
      clearPendingDismissTimer(targetId)
      const timer = setTimeout(() => {
        dismissTimers.delete(targetId)
        toastsState = toastsState.filter((t) => t.id !== targetId)
        emitChange()
        scheduleNextExpiration()
      }, DISMISS_ANIMATION_MS)
      dismissTimers.set(targetId, timer)
    })
    return
  }

  const target = toastsState.find((t) => t.id === id)
  if (!target || target.dismissing) return

  toastsState = toastsState.map((t) =>
    t.id === id ? { ...t, dismissing: true, lastResumedAt: null } : t
  )
  emitChange()
  scheduleNextExpiration()

  clearPendingDismissTimer(id)
  const timer = setTimeout(() => {
    dismissTimers.delete(id)
    toastsState = toastsState.filter((t) => t.id !== id)
    emitChange()
    scheduleNextExpiration()
  }, DISMISS_ANIMATION_MS)
  dismissTimers.set(id, timer)
}

export function pauseToastTimers(): void {
  if (isPaused) return
  isPaused = true
  clearExpirationTimer()

  const now = Date.now()
  toastsState = toastsState.map((t) => {
    if (
      t.dismissing ||
      !Number.isFinite(t.duration) ||
      t.lastResumedAt === null
    ) {
      return t
    }
    return {
      ...t,
      remainingMs: Math.max(0, t.remainingMs - (now - t.lastResumedAt)),
      lastResumedAt: null,
    }
  })
}

export function resumeToastTimers(): void {
  if (!isPaused) return
  isPaused = false

  const now = Date.now()
  toastsState = toastsState.map((t) => {
    if (t.dismissing || !Number.isFinite(t.duration)) return t
    return {
      ...t,
      lastResumedAt: now,
    }
  })

  scheduleNextExpiration()
}
