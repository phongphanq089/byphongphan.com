import type {
  MacToastCustomOptions,
  MacToastRecord,
  MacToastRenderFn,
} from "./types"

export const DEFAULT_TOASTER_ID = "default"
const MAX_TOAST_HISTORY = 7
const DEFAULT_DURATION_MS = 8500
const DISMISS_ANIMATION_MS = 300
const EMPTY_TOASTS: MacToastRecord[] = []

interface ToasterStore {
  toasts: MacToastRecord[]
  isPaused: boolean
  expirationTimer: ReturnType<typeof setTimeout> | null
  listeners: Set<() => void>
  dismissTimers: Map<string, ReturnType<typeof setTimeout>>
}

let toastCounter = 1
const stores = new Map<string, ToasterStore>()

function getOrCreateStore(toasterId = DEFAULT_TOASTER_ID): ToasterStore {
  let store = stores.get(toasterId)
  if (!store) {
    store = {
      toasts: [],
      isPaused: false,
      expirationTimer: null,
      listeners: new Set(),
      dismissTimers: new Map(),
    }
    stores.set(toasterId, store)
  }
  return store
}

function emitChange(store: ToasterStore): void {
  store.listeners.forEach((listener) => listener())
}

function clearExpirationTimer(store: ToasterStore): void {
  if (store.expirationTimer !== null) {
    clearTimeout(store.expirationTimer)
    store.expirationTimer = null
  }
}

function clearPendingDismissTimer(store: ToasterStore, id: string): void {
  const pending = store.dismissTimers.get(id)
  if (pending !== undefined) {
    clearTimeout(pending)
    store.dismissTimers.delete(id)
  }
}

function scheduleNextExpiration(toasterId: string): void {
  const store = getOrCreateStore(toasterId)
  clearExpirationTimer(store)
  if (store.isPaused || typeof window === "undefined") return

  const now = Date.now()
  let nextDelay = Infinity

  for (const toast of store.toasts) {
    if (toast.dismissing || !Number.isFinite(toast.duration)) continue
    const elapsed = toast.lastResumedAt !== null ? now - toast.lastResumedAt : 0
    const remaining = Math.max(0, toast.remainingMs - elapsed)
    if (remaining < nextDelay) {
      nextDelay = remaining
    }
  }

  if (!Number.isFinite(nextDelay)) return

  store.expirationTimer = setTimeout(() => {
    const firedAt = Date.now()
    const expiredIds: string[] = []

    for (const toast of store.toasts) {
      if (toast.dismissing || !Number.isFinite(toast.duration)) continue
      const elapsed =
        toast.lastResumedAt !== null ? firedAt - toast.lastResumedAt : 0
      if (toast.remainingMs - elapsed <= 16) {
        expiredIds.push(toast.id)
      }
    }

    for (const id of expiredIds) {
      dismissToast(id, toasterId)
    }

    scheduleNextExpiration(toasterId)
  }, nextDelay)
}

export function subscribeToasts(
  listener: () => void,
  toasterId = DEFAULT_TOASTER_ID
): () => void {
  const store = getOrCreateStore(toasterId)
  store.listeners.add(listener)
  return () => {
    store.listeners.delete(listener)
  }
}

export function getToastsSnapshot(
  toasterId = DEFAULT_TOASTER_ID
): MacToastRecord[] {
  return stores.get(toasterId)?.toasts ?? EMPTY_TOASTS
}

export function getServerToastsSnapshot(): MacToastRecord[] {
  return EMPTY_TOASTS
}

export function upsertCustomToast(
  render: MacToastRenderFn,
  options: MacToastCustomOptions = {}
): string {
  const toasterId = options.toasterId ?? DEFAULT_TOASTER_ID
  const store = getOrCreateStore(toasterId)
  const id = options.id ?? `mac-toast-${toastCounter++}`
  const now = Date.now()
  const duration = options.duration ?? DEFAULT_DURATION_MS
  const existingIndex = store.toasts.findIndex((t) => t.id === id)

  // Cancel scheduled removal if an in-flight dismiss is replaced in place
  clearPendingDismissTimer(store, id)

  const record: MacToastRecord = {
    id,
    toasterId,
    render,
    duration,
    remainingMs: duration,
    lastResumedAt: store.isPaused || !Number.isFinite(duration) ? null : now,
    createdAt: existingIndex > -1 ? store.toasts[existingIndex].createdAt : now,
    updatedAt: now,
    entering: existingIndex === -1 && typeof window !== "undefined",
    dismissing: false,
  }

  if (existingIndex > -1) {
    store.toasts = store.toasts.map((item, idx) =>
      idx === existingIndex ? record : item
    )
  } else {
    store.toasts = [record, ...store.toasts].slice(0, MAX_TOAST_HISTORY)
  }

  emitChange(store)
  scheduleNextExpiration(toasterId)

  if (existingIndex === -1 && typeof window !== "undefined") {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        store.toasts = store.toasts.map((t) =>
          t.id === id ? { ...t, entering: false } : t
        )
        emitChange(store)
      })
    })
  }

  return id
}

function dismissFromStore(
  store: ToasterStore,
  toasterId: string,
  id: string
): void {
  const target = store.toasts.find((t) => t.id === id)
  if (!target || target.dismissing) return

  store.toasts = store.toasts.map((t) =>
    t.id === id ? { ...t, dismissing: true, lastResumedAt: null } : t
  )
  emitChange(store)
  scheduleNextExpiration(toasterId)

  clearPendingDismissTimer(store, id)
  const timer = setTimeout(() => {
    store.dismissTimers.delete(id)
    store.toasts = store.toasts.filter((t) => t.id !== id)
    emitChange(store)
    scheduleNextExpiration(toasterId)
  }, DISMISS_ANIMATION_MS)
  store.dismissTimers.set(id, timer)
}

export function dismissToast(id?: string, toasterId?: string): void {
  if (!id) {
    const resolvedToasterId = toasterId ?? DEFAULT_TOASTER_ID
    const store = stores.get(resolvedToasterId)
    if (!store || store.toasts.length === 0) return

    clearExpirationTimer(store)
    const targetIds = store.toasts.map((t) => t.id)

    store.toasts = store.toasts.map((t) => ({
      ...t,
      dismissing: true,
      lastResumedAt: null,
    }))
    emitChange(store)

    targetIds.forEach((targetId) => {
      clearPendingDismissTimer(store, targetId)
      const timer = setTimeout(() => {
        store.dismissTimers.delete(targetId)
        store.toasts = store.toasts.filter((t) => t.id !== targetId)
        emitChange(store)
        scheduleNextExpiration(resolvedToasterId)
      }, DISMISS_ANIMATION_MS)
      store.dismissTimers.set(targetId, timer)
    })
    return
  }

  if (toasterId !== undefined) {
    const store = stores.get(toasterId)
    if (store) {
      dismissFromStore(store, toasterId, id)
    }
    return
  }

  for (const [storeId, store] of stores.entries()) {
    if (store.toasts.some((t) => t.id === id)) {
      dismissFromStore(store, storeId, id)
      return
    }
  }
}

export function pauseToastTimers(toasterId = DEFAULT_TOASTER_ID): void {
  const store = getOrCreateStore(toasterId)
  if (store.isPaused) return
  store.isPaused = true
  clearExpirationTimer(store)

  const now = Date.now()
  store.toasts = store.toasts.map((t) => {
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

export function resumeToastTimers(toasterId = DEFAULT_TOASTER_ID): void {
  const store = getOrCreateStore(toasterId)
  if (!store.isPaused) return
  store.isPaused = false

  const now = Date.now()
  store.toasts = store.toasts.map((t) => {
    if (t.dismissing || !Number.isFinite(t.duration)) return t
    return {
      ...t,
      lastResumedAt: now,
    }
  })

  scheduleNextExpiration(toasterId)
}
