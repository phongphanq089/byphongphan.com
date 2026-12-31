import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { useShallow } from "zustand/react/shallow"

export interface StudioLayoutSlice {
  /** Modal drawer driving the floating sidebar. */
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void

  /** Inset right drawer for source code inspection. */
  codeOpen: boolean
  setCodeOpen: (open: boolean) => void
  toggleCode: () => void
  closeCode: () => void

  /** Item's docs availability, mirrored from the route (synced via syncActiveItem). */
  docsAvailable: boolean
}

export interface StudioPlaygroundSlice {
  activeVariantId: string | undefined
  setActiveVariantId: (variantId: string | null | undefined) => void
  customizerValues: Record<string, string | number | boolean>
  setCustomizerValue: (key: string, value: string | number | boolean) => void
  resetCustomizer: () => void
  /** Sync/reset playground state whenever the staged item changes. */
  syncActiveItem: (itemId: string | null, docsAvailable: boolean) => void
}

export type StudioViewport = "desktop" | "tablet" | "mobile"

export interface StudioCanvasSlice {
  showGrid: boolean
  showArcBands: boolean
  viewport: StudioViewport
  toggleGrid: () => void
  toggleArcBands: () => void
  setViewport: (viewport: StudioViewport) => void
}

export type StudioStore = StudioLayoutSlice &
  StudioPlaygroundSlice &
  StudioCanvasSlice

/**
 * Single Zustand store for the UI Studio's interactive client state.
 * Route-derived identity (active item / collection / slug) deliberately
 * stays out — TanStack Router + the static registry adapter own that.
 *
 * Persistence is opt-in and SSR-safe: `persist` skips hydration on the
 * server, and `StudioShell` triggers `rehydrate()` after mount.
 */
export const useStudioStore = create<StudioStore>()(
  persist(
    (set) => ({
      // ─── Layout slice ───────────────────────────────────────────────────
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      codeOpen: false,
      setCodeOpen: (open) => set({ codeOpen: open }),
      toggleCode: () => set((state) => ({ codeOpen: !state.codeOpen })),
      closeCode: () => set({ codeOpen: false }),

      docsAvailable: false,

      // ─── Playground slice ───────────────────────────────────────────────
      activeVariantId: undefined,
      setActiveVariantId: (variantId) =>
        set({ activeVariantId: variantId ?? undefined }),

      customizerValues: {},
      setCustomizerValue: (key, value) =>
        set((state) => ({
          customizerValues: { ...state.customizerValues, [key]: value },
        })),
      resetCustomizer: () => set({ customizerValues: {} }),

      syncActiveItem: (itemId, docsAvailable) =>
        set((state) => ({
          codeOpen: itemId ? state.codeOpen : false,
          docsAvailable,
          activeVariantId: undefined,
          customizerValues: {},
          viewport: "desktop",
        })),

      // ─── Canvas slice ───────────────────────────────────────────────────
      showGrid: true,
      showArcBands: true,
      viewport: "desktop",
      toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
      toggleArcBands: () =>
        set((state) => ({ showArcBands: !state.showArcBands })),
      setViewport: (viewport) => set({ viewport }),
    }),
    {
      name: "ui-studio-prefs",
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          // Server render — inert storage; skipped via skipHydration
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          }
        }
        return window.localStorage
      }),
      partialize: (state) => ({
        showGrid: state.showGrid,
        showArcBands: state.showArcBands,
      }),
      skipHydration: true,
      merge: (persistedState, currentState) => {
        const prefs = (persistedState ?? {}) as Partial<
          Pick<StudioStore, "showGrid" | "showArcBands">
        >
        try {
          window.localStorage.removeItem("ui-studio-sidebar-open")
        } catch {
          // localStorage unavailable (private mode) — keep defaults
        }
        return {
          ...currentState,
          ...prefs,
        }
      },
    }
  )
)

/** Hydrate persisted prefs — call once, after mount, from the shell. */
export const rehydrateStudioPrefs = () => useStudioStore.persist.rehydrate()

/** Reset the whole store — exposed for tests / storybook-like harnesses. */
export const resetStudioStore = () =>
  useStudioStore.setState({
    sidebarOpen: false,
    codeOpen: false,
    docsAvailable: false,
    activeVariantId: undefined,
    customizerValues: {},
    showGrid: true,
    showArcBands: true,
    viewport: "desktop",
  })

/** Fine-grained selector hooks — components subscribe to exactly what they need. */
export const useStudioCustomizer = () =>
  useStudioStore(
    useShallow((state) => ({
      customizerValues: state.customizerValues,
      setCustomizerValue: state.setCustomizerValue,
      resetCustomizer: state.resetCustomizer,
    }))
  )
