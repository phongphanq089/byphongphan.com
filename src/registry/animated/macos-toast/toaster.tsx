import { cn } from "cn"
import { Layers, Pin, X } from "lucide-react"
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { createPortal } from "react-dom"

import { setMacToastSoundEnabled } from "./sound"
import {
  DEFAULT_TOASTER_ID,
  dismissToast,
  getServerToastsSnapshot,
  getToastsSnapshot,
  pauseToastTimers,
  resumeToastTimers,
  subscribeToasts,
} from "./store"
import { MeasuredToastSlot } from "./toast-slot"
import type { MacToasterProps, MacToastPosition } from "./types"
import { selectTone } from "./variants"

const DEFAULT_CARD_HEIGHT = 76
const STACK_GAP_PX = 10
const DECK_PEEK_STEP_PX = 13
const EXPANDED_HEADER_OFFSET_PX = 36
const HOVER_LEAVE_DEBOUNCE_MS = 100

const emptySubscribe = () => () => {}
const getIsClient = () => true
const getIsServer = () => false

const POSITION_CLASSES: Record<MacToastPosition, string> = {
  "top-left":
    "top-[max(1rem,env(safe-area-inset-top))] inset-x-4 mx-auto sm:inset-x-auto sm:mx-0 sm:top-6 sm:left-5",
  "top-center":
    "top-[max(1rem,env(safe-area-inset-top))] inset-x-4 mx-auto sm:inset-x-auto sm:mx-0 sm:top-6 sm:left-1/2 sm:-translate-x-1/2",
  "top-right":
    "top-[max(1rem,env(safe-area-inset-top))] inset-x-4 mx-auto sm:inset-x-auto sm:mx-0 sm:top-6 sm:right-5",
  "bottom-left":
    "bottom-[max(1rem,env(safe-area-inset-bottom))] inset-x-4 mx-auto sm:inset-x-auto sm:mx-0 sm:bottom-6 sm:left-5",
  "bottom-center":
    "bottom-[max(1rem,env(safe-area-inset-bottom))] inset-x-4 mx-auto sm:inset-x-auto sm:mx-0 sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2",
  "bottom-right":
    "bottom-[max(1rem,env(safe-area-inset-bottom))] inset-x-4 mx-auto sm:inset-x-auto sm:mx-0 sm:bottom-6 sm:right-5",
}

function computeExpandedLayout(
  toastIds: readonly string[],
  heights: Readonly<Record<string, number>>,
  headerOffset: number
): { offsets: number[]; totalHeight: number } {
  const offsets: number[] = []
  let y = headerOffset

  for (const id of toastIds) {
    offsets.push(y)
    y += (heights[id] ?? DEFAULT_CARD_HEIGHT) + STACK_GAP_PX
  }

  return {
    offsets,
    totalHeight: Math.max(0, y - STACK_GAP_PX),
  }
}

/**
 * Fixed viewport host for macOS Sequoia stacked glass toasts.
 * Manages 3D deck expansion, zero-flicker hover bridging, pin controls,
 * and auto-dismiss timer pausing.
 */
export function MacOSToaster({
  toasterId = DEFAULT_TOASTER_ID,
  position = "top-right",
  expandByDefault = false,
  theme = "auto",
  material = "frosted",
  maxVisible = 3,
  soundEnabled,
  portal = true,
  ariaLabel = "Notifications",
  className,
}: MacToasterProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getIsClient,
    getIsServer
  )
  const subscribe = useCallback(
    (listener: () => void) => subscribeToasts(listener, toasterId),
    [toasterId]
  )
  const getSnapshot = useCallback(
    () => getToastsSnapshot(toasterId),
    [toasterId]
  )
  const toasts = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerToastsSnapshot
  )

  const [isHovered, setIsHovered] = useState(false)
  const [isPinned, setIsPinned] = useState(false)
  const [heights, setHeights] = useState<Record<string, number>>({})
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (soundEnabled !== undefined) {
      setMacToastSoundEnabled(soundEnabled)
    }
  }, [soundEnabled])

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current !== null) {
        clearTimeout(hoverTimeoutRef.current)
      }
      resumeToastTimers(toasterId)
    }
  }, [toasterId])

  const shouldPause = toasts.length > 0 && (isHovered || isPinned)
  useEffect(() => {
    if (shouldPause) {
      pauseToastTimers(toasterId)
    } else {
      resumeToastTimers(toasterId)
    }
  }, [shouldPause, toasterId])

  const handleHeightChange = useCallback((id: string, nextHeight: number) => {
    setHeights((prev) => {
      if (prev[id] === nextHeight) return prev
      return { ...prev, [id]: nextHeight }
    })
  }, [])

  const handlePointerEnter = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return
    if (hoverTimeoutRef.current !== null) {
      clearTimeout(hoverTimeoutRef.current)
      hoverTimeoutRef.current = null
    }
    setIsHovered(true)
  }

  const handlePointerLeave = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return
    if (hoverTimeoutRef.current !== null) {
      clearTimeout(hoverTimeoutRef.current)
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false)
      hoverTimeoutRef.current = null
    }, HOVER_LEAVE_DEBOUNCE_MS)
  }

  if (toasts.length === 0) return null

  const isExpanded = expandByDefault || isPinned || isHovered
  const isBottom = position.startsWith("bottom")
  const visibleDeckCount = Math.min(toasts.length, Math.max(1, maxVisible))

  const frontHeight = heights[toasts[0].id] ?? DEFAULT_CARD_HEIGHT

  const headerOffset =
    toasts.length > 1 && isExpanded ? EXPANDED_HEADER_OFFSET_PX : 0
  const { offsets: expandedOffsets, totalHeight: expandedTotalHeight } =
    computeExpandedLayout(
      toasts.map((toast) => toast.id),
      heights,
      headerOffset
    )

  const collapsedBridgeHeight =
    frontHeight +
    (visibleDeckCount - 1) * DECK_PEEK_STEP_PX +
    (toasts.length > 1 ? 26 : 0)

  const activeBridgeHeight = isExpanded
    ? Math.max(frontHeight, expandedTotalHeight)
    : collapsedBridgeHeight

  const pillSurfaceClass = selectTone(
    theme,
    "border-black/[0.08] bg-[#fbfbfd]/90 text-zinc-700",
    "border-white/[0.12] bg-[#1c1c20]/90 text-zinc-200",
    "border-black/[0.08] bg-[#fbfbfd]/90 text-zinc-700 dark:border-white/[0.12] dark:bg-[#1c1c20]/90 dark:text-zinc-200"
  )

  const clearButtonHoverClass = selectTone(
    theme,
    "text-zinc-600 hover:bg-rose-50 hover:text-rose-600",
    "text-zinc-300 hover:bg-rose-500/20 hover:text-rose-300",
    "text-zinc-600 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-300 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
  )

  const pinIdleClass = selectTone(
    theme,
    "text-zinc-600 hover:text-zinc-900",
    "text-zinc-300 hover:text-white",
    "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
  )

  const indicatorSurfaceClass = selectTone(
    theme,
    "border-black/[0.08] bg-[#fbfbfd]/88 text-zinc-600",
    "border-white/[0.12] bg-[#1c1c20]/88 text-zinc-300",
    "border-black/[0.08] bg-[#fbfbfd]/88 text-zinc-600 dark:border-white/[0.12] dark:bg-[#1c1c20]/88 dark:text-zinc-300"
  )

  const viewport = (
    <section
      aria-label={ariaLabel}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        width: "372px",
        maxWidth: "calc(100vw - 32px)",
        height: `${activeBridgeHeight}px`,
        transition: "height 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={cn(
        "pointer-events-auto fixed z-[9999] select-none motion-reduce:transition-none",
        POSITION_CLASSES[position],
        className
      )}
    >
      {/* Zero-Flicker Hover Bridge */}
      <div className="pointer-events-auto absolute -inset-3" />

      {/* Top Stack Control Bar */}
      {toasts.length > 1 && (
        <div
          style={{
            position: "absolute",
            top: isBottom ? "auto" : 0,
            bottom: isBottom ? 0 : "auto",
            left: 0,
            right: 0,
            zIndex: 120,
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded
              ? "translate3d(0, 0, 0) scale(1)"
              : `translate3d(0, ${isBottom ? 8 : -8}px, 0) scale(0.95)`,
            pointerEvents: isExpanded ? "auto" : "none",
            transition:
              "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
          }}
          className="flex items-center justify-between px-1 motion-reduce:transition-none"
        >
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-xl",
              pillSurfaceClass
            )}
          >
            <Layers className="size-3 text-primary" aria-hidden="true" />
            <span className="tabular-nums">{toasts.length} Notifications</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPinned((prev) => !prev)}
              aria-pressed={isPinned}
              title={isPinned ? "Unpin stack" : "Pin stack expanded"}
              className={cn(
                "flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-xl transition-all",
                isPinned
                  ? "border-sky-400/50 bg-sky-500/25 text-sky-600 dark:text-sky-300"
                  : cn(pillSurfaceClass, pinIdleClass)
              )}
            >
              <Pin className="size-3" aria-hidden="true" />
              <span>{isPinned ? "Unpin" : "Pin"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPinned(false)
                setIsHovered(false)
                dismissToast(undefined, toasterId)
              }}
              className={cn(
                "flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-xl transition-all",
                pillSurfaceClass,
                clearButtonHoverClass
              )}
            >
              <X className="size-3" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>
        </div>
      )}

      {/* 3D Stacked Deck Items */}
      {toasts.map((toast, index) => (
        <MeasuredToastSlot
          key={toast.id}
          toast={toast}
          index={index}
          total={toasts.length}
          maxVisible={visibleDeckCount}
          isExpanded={isExpanded}
          position={position}
          theme={theme}
          material={material}
          frontHeight={frontHeight}
          expandedOffsetY={expandedOffsets[index]}
          onHeightChange={handleHeightChange}
        />
      ))}

      {/* Collapsed Stack Indicator Pill */}
      {toasts.length > 1 && !isExpanded && (
        <div
          style={{
            position: "absolute",
            top: isBottom
              ? "auto"
              : `${frontHeight + (visibleDeckCount - 1) * DECK_PEEK_STEP_PX + 7}px`,
            bottom: isBottom
              ? `${frontHeight + (visibleDeckCount - 1) * DECK_PEEK_STEP_PX + 7}px`
              : "auto",
            right: position.endsWith("left") ? "auto" : "14px",
            left: position.endsWith("left") ? "14px" : "auto",
            zIndex: 90,
          }}
          className="pointer-events-auto transition-all duration-300 motion-reduce:transition-none"
        >
          <button
            type="button"
            onClick={() => setIsPinned(true)}
            aria-label={`Expand ${toasts.length} notifications`}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums shadow-sm backdrop-blur-xl outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
              indicatorSurfaceClass
            )}
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-400"
            />
            <span>+{toasts.length - 1} stacked</span>
            <span className="hidden sm:inline">• Hover to expand</span>
            <span className="inline sm:hidden">• Tap to expand</span>
          </button>
        </div>
      )}
    </section>
  )

  if (portal && isClient) {
    return createPortal(viewport, document.body)
  }

  return viewport
}
