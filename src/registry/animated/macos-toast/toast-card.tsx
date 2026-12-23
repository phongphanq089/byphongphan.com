import { cn } from "cn"
import { ChevronDown, ChevronUp, Send, X } from "lucide-react"
import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react"

import { dismissToast } from "./store"
import type { MacToastCardProps } from "./types"
import {
  getToastSurfaceClasses,
  MAC_TOAST_VARIANT_STYLES,
  selectTone,
} from "./variants"

const SWIPE_DISMISS_DISTANCE = 95
const SWIPE_FLICK_DISTANCE = 40
const SWIPE_FLICK_VELOCITY = 0.48
const TAP_SLOP_PX = 5

/**
 * macOS Sequoia-inspired notification card with four-layer zero-bleed glass
 * occlusion, asymmetric rear-card content suppression, split hairline actions,
 * inline quick reply, expandable drawer, and swipe-to-dismiss gestures.
 */
export function MacOSToastCard({
  toastId,
  title,
  description,
  variant = "default",
  timestamp = "now",
  subtitle,
  icon,
  action,
  cancel,
  expandableContent,
  expandLabel = "Click to inspect details",
  collapseLabel = "Hide details",
  replyConfig,
  progress,
  progressLabel = "Receiving...",
  progressCompleteLabel = "Transfer Complete",
  position = "top-right",
  theme = "auto",
  material = "frosted",
  stackIndex = 0,
  stackExpanded = true,
  totalToasts = 1,
  frontHeight = 0,
  className,
}: MacToastCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const dragStartRef = useRef({ x: 0, time: 0 })
  const replyInputRef = useRef<HTMLInputElement>(null)

  const style =
    MAC_TOAST_VARIANT_STYLES[variant] ?? MAC_TOAST_VARIANT_STYLES.default
  const hasSplitActions = Boolean(action || cancel || replyConfig)
  const isLeftAligned = position.endsWith("left")
  const swipeSign = isLeftAligned ? -1 : 1

  const isCollapsedBehind = stackIndex > 0 && !stackExpanded
  const isFrontStacked = stackIndex === 0 && !stackExpanded && totalToasts > 1

  useEffect(() => {
    if (replyOpen) {
      replyInputRef.current?.focus()
    }
  }, [replyOpen])

  const surfaceClasses = getToastSurfaceClasses(
    material,
    theme,
    isFrontStacked,
    isCollapsedBehind
  )

  // Asymmetric suppression: hide rear text fast (75ms) on collapse, delay reveal (75ms) on expand
  const contentVisibilityClass = isCollapsedBehind
    ? "pointer-events-none invisible opacity-0 transition-[opacity,visibility] duration-75 ease-out motion-reduce:transition-none"
    : "pointer-events-auto visible opacity-100 transition-[opacity,visibility] delay-75 duration-200 ease-out motion-reduce:transition-none"

  const closePillClasses = selectTone(
    theme,
    "border-black/[0.1] bg-white/95 text-zinc-600 hover:bg-white",
    "border-white/[0.16] bg-zinc-800/95 text-zinc-300 hover:bg-zinc-700",
    "border-black/[0.1] bg-white/95 text-zinc-600 hover:bg-white dark:border-white/[0.16] dark:bg-zinc-800/95 dark:text-zinc-300 dark:hover:bg-zinc-700"
  )

  const subtitleBadgeClasses = selectTone(
    theme,
    "border-black/[0.07] bg-black/[0.05] text-zinc-600",
    "border-white/[0.08] bg-white/[0.08] text-zinc-300",
    "border-black/[0.07] bg-black/[0.05] text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-zinc-300"
  )

  const subtextClass = selectTone(
    theme,
    "text-zinc-600",
    "text-zinc-300/90",
    "text-zinc-600 dark:text-zinc-300/90"
  )

  const dividerClass = selectTone(
    theme,
    "divide-black/[0.07] border-black/[0.07]",
    "divide-white/[0.09] border-white/[0.09]",
    "divide-black/[0.07] border-black/[0.07] dark:divide-white/[0.09] dark:border-white/[0.09]"
  )

  const primaryActionTone = selectTone(
    theme,
    "text-blue-600 hover:bg-black/[0.04] active:bg-black/[0.08]",
    "text-sky-400 hover:bg-white/[0.07] active:bg-white/[0.12]",
    "text-blue-600 hover:bg-black/[0.04] active:bg-black/[0.08] dark:text-sky-400 dark:hover:bg-white/[0.07] dark:active:bg-white/[0.12]"
  )

  const secondaryActionTone = selectTone(
    theme,
    "text-zinc-500 hover:bg-black/[0.04] active:bg-black/[0.08]",
    "text-zinc-400 hover:bg-white/[0.07] active:bg-white/[0.12]",
    "text-zinc-500 hover:bg-black/[0.04] active:bg-black/[0.08] dark:text-zinc-400 dark:hover:bg-white/[0.07] dark:active:bg-white/[0.12]"
  )

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isCollapsedBehind) return
    const target = e.target as HTMLElement | null
    if (target?.closest("button, input, textarea, a")) return

    dragStartRef.current = {
      x: e.clientX - dragX,
      time: performance.now(),
    }
    setIsDragging(true)

    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Pointer capture may fail in synthetic or cross-frame interactions
    }
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    const rawDelta = e.clientX - dragStartRef.current.x
    const directional = rawDelta * swipeSign
    // Dampen rubber-band pull in the non-dismiss direction
    const constrained = directional < 0 ? rawDelta * 0.2 : rawDelta
    setDragX(constrained)
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    setIsDragging(false)

    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // Ignore if pointer was not captured
    }

    const elapsed = Math.max(1, performance.now() - dragStartRef.current.time)
    const directionalDist = dragX * swipeSign
    const directionalVelocity = directionalDist / elapsed

    if (
      directionalDist > SWIPE_DISMISS_DISTANCE ||
      (directionalDist > SWIPE_FLICK_DISTANCE &&
        directionalVelocity > SWIPE_FLICK_VELOCITY)
    ) {
      setDragX(420 * swipeSign)
      dismissToast(toastId)
      return
    }

    if (Math.abs(dragX) < TAP_SLOP_PX && expandableContent) {
      setExpanded((prev) => !prev)
    }

    setDragX(0)
  }

  const handleReplySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = replyText.trim()
    if (!trimmed) return
    replyConfig?.onSend?.(trimmed)
    setReplyText("")
    dismissToast(toastId)
  }

  const clampedProgress =
    typeof progress === "number"
      ? Math.max(0, Math.min(100, Math.round(progress)))
      : undefined

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: `translate3d(${dragX}px, 0, 0)`,
        opacity:
          dragX * swipeSign > 0
            ? Math.max(0, 1 - (dragX * swipeSign) / 280)
            : 1,
        transition: isDragging
          ? "none"
          : "transform 380ms cubic-bezier(0.22, 1.25, 0.36, 1), opacity 250ms ease",
      }}
      className={cn(
        "group relative w-[372px] max-w-[calc(100vw-32px)] touch-pan-y font-sans select-none",
        className
      )}
    >
      {/* Floating macOS Top-Left Close Button */}
      {!isCollapsedBehind && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            dismissToast(toastId)
          }}
          aria-label="Close notification"
          className={cn(
            "absolute -top-2 -left-2 z-30 flex size-5.5 scale-75 cursor-pointer items-center justify-center rounded-full border opacity-0 shadow-[0_3px_10px_rgba(0,0,0,0.28),inset_0_1px_0_0_rgba(255,255,255,0.45)] backdrop-blur-xl transition-all duration-200 ease-out group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100 after:absolute after:-inset-2 active:scale-90 motion-reduce:transition-none [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100",
            closePillClasses
          )}
        >
          <X className="size-3 stroke-[2.6]" aria-hidden="true" />
        </button>
      )}

      {/* Main Occlusion Surface Container */}
      <div
        style={{
          minHeight:
            isCollapsedBehind && frontHeight > 0
              ? `${frontHeight}px`
              : undefined,
          maxHeight:
            isCollapsedBehind && frontHeight > 0
              ? `${frontHeight}px`
              : undefined,
        }}
        className={cn(
          "relative flex flex-col overflow-hidden rounded-[20px] border transition-[background-color,filter,border-color,box-shadow] duration-250 ease-out motion-reduce:transition-none",
          surfaceClasses,
          expandableContent
            ? "cursor-pointer"
            : "cursor-grab active:cursor-grabbing"
        )}
      >
        {/* Ambient Glow Behind Icon — Suppressed Immediately When Collapsed Behind */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 -left-6 size-28 -translate-y-1/2 rounded-full blur-2xl",
            style.glow,
            contentVisibilityClass
          )}
        />

        {/* Inner Content Layer */}
        <div className={contentVisibilityClass}>
          <div className="relative flex items-stretch">
            {/* Left Content Area */}
            <div className="relative z-10 flex min-w-0 flex-1 items-center gap-3.5 px-3.5 py-3">
              {/* Tactile 3D App Squircle Icon */}
              <div
                aria-hidden="true"
                className={cn(
                  "relative flex size-10 shrink-0 items-center justify-center rounded-[11px] shadow-[0_6px_14px_-3px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none",
                  style.badgeBg,
                  style.badgeBorder,
                  style.iconColor
                )}
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[11px] bg-gradient-to-b from-white/30 to-transparent" />
                <span className="relative z-10">
                  {icon ?? style.defaultIcon}
                </span>
              </div>

              {/* Text & Metadata */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <p
                      title={typeof title === "string" ? title : undefined}
                      className="min-w-0 truncate text-[13.5px] font-semibold tracking-[-0.015em]"
                    >
                      {title}
                    </p>
                    {subtitle && (
                      <span
                        title={subtitle}
                        className={cn(
                          "max-w-[45%] min-w-0 shrink truncate rounded-full border px-1.5 py-0.5 text-[10px] leading-none font-medium",
                          subtitleBadgeClasses
                        )}
                      >
                        {subtitle}
                      </span>
                    )}
                  </div>

                  {!hasSplitActions && (
                    <span className="shrink-0 text-[11px] font-medium whitespace-nowrap text-zinc-400">
                      {timestamp}
                    </span>
                  )}
                </div>

                {description && (
                  <p
                    className={cn(
                      "mt-0.5 line-clamp-2 text-[12.5px] leading-[1.35] [overflow-wrap:anywhere] break-words",
                      subtextClass
                    )}
                  >
                    {description}
                  </p>
                )}

                {/* Live Progress Bar */}
                {clampedProgress !== undefined && (
                  <div className="mt-2">
                    <div className="mb-1 flex items-center justify-between text-[10.5px] font-medium">
                      <span
                        className={selectTone(
                          theme,
                          "text-sky-600",
                          "text-sky-400",
                          "text-sky-600 dark:text-sky-400"
                        )}
                      >
                        {clampedProgress < 100
                          ? progressLabel
                          : progressCompleteLabel}
                      </span>
                      <span className="tabular-nums opacity-75">
                        {clampedProgress}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={clampedProgress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className={cn(
                        "h-1.5 w-full overflow-hidden rounded-full",
                        selectTone(
                          theme,
                          "bg-black/10",
                          "bg-white/10",
                          "bg-black/10 dark:bg-white/10"
                        )
                      )}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-300 motion-reduce:transition-none"
                        style={{ width: `${clampedProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Expandable Details Trigger */}
                {expandableContent && (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={(e) => {
                      e.stopPropagation()
                      setExpanded((prev) => !prev)
                    }}
                    className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-sky-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                  >
                    {expanded ? (
                      <>
                        <ChevronUp className="size-3" aria-hidden="true" />
                        <span>{collapseLabel}</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="size-3" aria-hidden="true" />
                        <span>{expandLabel}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Right Split Vertical Hairline Action Column */}
            {hasSplitActions && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  "relative z-10 flex w-[90px] shrink-0 flex-col divide-y border-l",
                  dividerClass
                )}
              >
                {replyConfig && (
                  <button
                    type="button"
                    aria-expanded={replyOpen}
                    onClick={() => setReplyOpen((prev) => !prev)}
                    className={cn(
                      "flex flex-1 cursor-pointer items-center justify-center px-2.5 text-center text-[12.5px] leading-tight font-semibold break-words transition-colors",
                      primaryActionTone
                    )}
                  >
                    {replyOpen ? "Hide" : replyConfig.buttonLabel || "Reply"}
                  </button>
                )}
                {action && (
                  <button
                    type="button"
                    onClick={() => {
                      action.onClick?.()
                      if (!action.keepOpen) dismissToast(toastId)
                    }}
                    className={cn(
                      "flex flex-1 cursor-pointer items-center justify-center px-2.5 text-center text-[12.5px] leading-tight font-semibold break-words transition-colors",
                      primaryActionTone
                    )}
                  >
                    {action.label}
                  </button>
                )}
                {cancel && (
                  <button
                    type="button"
                    onClick={() => {
                      cancel.onClick?.()
                      dismissToast(toastId)
                    }}
                    className={cn(
                      "flex flex-1 cursor-pointer items-center justify-center px-2.5 text-center text-[12px] leading-tight font-medium break-words transition-colors",
                      secondaryActionTone
                    )}
                  >
                    {cancel.label}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Inline Quick Reply Input */}
          {replyConfig && replyOpen && (
            <form
              onSubmit={handleReplySubmit}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "flex items-center gap-2 border-t px-3 py-2",
                selectTone(
                  theme,
                  "border-black/[0.08] bg-black/[0.03]",
                  "border-white/[0.08] bg-black/35",
                  "border-black/[0.08] bg-black/[0.03] dark:border-white/[0.08] dark:bg-black/35"
                )
              )}
            >
              <input
                ref={replyInputRef}
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={replyConfig.placeholder || "Write a reply..."}
                aria-label={replyConfig.placeholder || "Quick reply"}
                className={cn(
                  "min-w-0 flex-1 rounded-full border px-3 py-1 text-xs outline-none",
                  selectTone(
                    theme,
                    "border-black/15 bg-white text-zinc-900 focus:border-blue-500",
                    "border-white/15 bg-white/10 text-white placeholder:text-zinc-400 focus:border-sky-400",
                    "border-black/15 bg-white text-zinc-900 focus:border-blue-500 dark:border-white/15 dark:bg-white/10 dark:text-white dark:placeholder:text-zinc-400 dark:focus:border-sky-400"
                  )
                )}
              />
              <button
                type="submit"
                aria-label="Send reply"
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-sky-500 text-white transition-all hover:bg-sky-400 active:scale-95"
              >
                <Send className="size-3" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Expandable Details Drawer */}
          {expandableContent && expanded && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "overflow-x-auto border-t px-3.5 py-2.5 font-mono text-[11.5px] leading-relaxed [overflow-wrap:anywhere] break-words",
                selectTone(
                  theme,
                  "border-black/[0.08] bg-black/[0.04] text-zinc-700",
                  "border-white/[0.08] bg-black/45 text-zinc-300",
                  "border-black/[0.08] bg-black/[0.04] text-zinc-700 dark:border-white/[0.08] dark:bg-black/45 dark:text-zinc-300"
                )
              )}
            >
              {expandableContent}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
