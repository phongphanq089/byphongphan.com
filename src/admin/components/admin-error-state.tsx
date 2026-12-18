import { RotateCw } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"

import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/ui/core/button"

export interface AdminErrorStateProps {
  icon?: ReactNode
  title?: string
  description?: string
  error?: unknown
  onRetry?: () => void
  retryLabel?: string
  isRetrying?: boolean
  actions?: ReactNode
  fullHeight?: boolean
  className?: string
}

function resolveErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }
  if (typeof error === "string" && error.trim()) {
    return error
  }
  return fallback
}

function splitErrorTitle(title: string): {
  primary: string
  accent: string | null
} {
  const words = title.trim().split(/\s+/)
  if (words.length <= 2) {
    return { primary: title, accent: null }
  }
  const splitIndex = Math.max(1, words.length - 2)
  return {
    primary: words.slice(0, splitIndex).join(" "),
    accent: words.slice(splitIndex).join(" "),
  }
}

function ErrorOrbitEmblem() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div
      className="relative mb-6 flex size-32 items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Floor glow reflection under the triangle */}
      <div className="pointer-events-none absolute bottom-5 h-2.5 w-20 rounded-full bg-rose-500/45 blur-md dark:bg-rose-500/55" />

      {/* Glowing rounded triangle */}
      <motion.svg
        className="relative z-10 size-30 drop-shadow-[0_0_18px_rgba(244,63,94,0.35)]"
        viewBox="0 0 96 88"
        fill="none"
        animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <defs>
          <linearGradient
            id="admin-error-triangle-fill"
            x1="48"
            y1="6"
            x2="48"
            y2="82"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="rgba(244, 63, 94, 0.34)" />
            <stop offset="100%" stopColor="rgba(244, 63, 94, 0.06)" />
          </linearGradient>
        </defs>

        <path
          d="M41.1 10.6C44.2 5.2 51.8 5.2 54.9 10.6L87.4 67.4C90.5 72.8 86.6 79.5 80.5 79.5H15.5C9.4 79.5 5.5 72.8 8.6 67.4L41.1 10.6Z"
          fill="url(#admin-error-triangle-fill)"
          className="stroke-rose-400/80 dark:stroke-rose-400"
          strokeWidth="1.75"
        />

        {/* Exclamation mark */}
        <rect
          x="45.2"
          y="29"
          width="5.6"
          height="23"
          rx="2.8"
          className="fill-rose-600 dark:fill-white"
        />
        <circle
          cx="48"
          cy="61"
          r="3.2"
          className="fill-rose-600 dark:fill-white"
        />
      </motion.svg>
    </div>
  )
}

export function AdminErrorState({
  icon,
  title = "Something went wrong",
  description,
  error,
  onRetry,
  retryLabel = "Retry",
  isRetrying = false,
  actions,
  fullHeight = true,
  className,
}: AdminErrorStateProps) {
  const { primary, accent } = splitErrorTitle(title)
  const message =
    description ??
    resolveErrorMessage(
      error,
      "Please check your database connection and try again."
    )

  return (
    <div
      role="alert"
      className={cn(
        "relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border border-rose-500/20 bg-card/50 px-6 py-12 text-center shadow-xs dark:bg-[#0b090a]",
        fullHeight && "min-h-[calc(100svh-13rem)]",
        className
      )}
    >
      {/* Ambient top-left & bottom-right rose radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(244,63,94,0.12),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(244,63,94,0.09),transparent_50%)]"
      />

      <div className="relative z-10 flex flex-col items-center">
        {icon ? (
          <div className="mb-5 flex size-14 items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-500 dark:text-rose-400">
            {icon}
          </div>
        ) : (
          <ErrorOrbitEmblem />
        )}

        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          <span>{primary}</span>
          {accent && (
            <>
              {" "}
              <span className="text-rose-500 dark:text-rose-400">{accent}</span>
            </>
          )}
        </h3>

        <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {message}
        </p>

        {(onRetry || actions) && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {onRetry && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isRetrying}
                onClick={onRetry}
                className="h-9 gap-2 rounded-full border-border/80 bg-background/70 px-5 text-xs hover:border-rose-500/40 hover:bg-rose-500/10"
              >
                <RotateCw
                  className={cn("size-3.5", isRetrying && "animate-spin")}
                />
                <span>{isRetrying ? "Retrying..." : retryLabel}</span>
              </Button>
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
