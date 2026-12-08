import type { ErrorComponentProps } from "@tanstack/react-router"
import { Link, rootRouteId, useMatch, useRouter } from "@tanstack/react-router"
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Code2,
  Copy,
  Home,
  Layers,
  RefreshCw,
  WifiOff,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/ui/core/button"
import { Kbd } from "@/shared/ui/core/kbd"

interface StackFrame {
  method: string
  location: string
  isInternal: boolean
}

/**
 * Checks whether the error was caused by lost internet connection
 * or a dynamic import chunk failure (e.g. offline or new deployment hash mismatch).
 */
function isNetworkOrChunkError(error: unknown): boolean {
  if (typeof window !== "undefined" && !navigator.onLine) {
    return true
  }
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    return (
      msg.includes("failed to fetch dynamically imported module") ||
      msg.includes("failed to fetch") ||
      msg.includes("network error") ||
      msg.includes("loading chunk") ||
      msg.includes("dynamically imported module") ||
      error.name === "ChunkLoadError"
    )
  }
  return false
}

/**
 * Parses a standard JavaScript error stack string into structured stack frames.
 */
function parseStackTrace(stack?: string): StackFrame[] {
  if (!stack) return []
  const lines = stack.split("\n")
  const frames: StackFrame[] = []

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed.startsWith("at ")) continue

    const matchWithMethod = trimmed.match(
      /^at\s+(?:async\s+)?([^\s(]+)\s+\((.+)\)$/
    )
    const matchWithoutMethod = trimmed.match(/^at\s+(?:async\s+)?(.+)$/)

    if (matchWithMethod) {
      const method = matchWithMethod[1]
      const location = matchWithMethod[2]
      const isInternal =
        location.includes("node_modules") ||
        location.includes("chunk-") ||
        location.includes("@tanstack") ||
        location.includes("react-dom") ||
        location.includes("vite/")
      frames.push({ method, location, isInternal })
    } else if (matchWithoutMethod) {
      const location = matchWithoutMethod[1]
      const isInternal =
        location.includes("node_modules") ||
        location.includes("chunk-") ||
        location.includes("@tanstack") ||
        location.includes("react-dom") ||
        location.includes("vite/")
      frames.push({ method: "<anonymous>", location, isInternal })
    }
  }

  return frames
}

/**
 * Extracts a referenced file/URL from the error message if present.
 */
function extractSourceFromError(error: unknown): string | null {
  if (!(error instanceof Error)) return null
  const match = error.message.match(/https?:\/\/[^\s'")]+/)
  if (match) return match[0]
  const fileMatch = error.message.match(
    /(?:\/|\.\/)[a-zA-Z0-9_\-./]+\.[a-zA-Z0-9]+/
  )
  if (fileMatch) return fileMatch[0]
  return null
}

/**
 * Clean, dual-theme runtime error boundary overlay for TanStack Start.
 * Displays concise diagnostics, optional stack/raw trace inspection,
 * clipboard copy, and one-click recovery actions.
 */
export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter()
  const isRoot = useMatch({
    strict: false,
    select: (state) => state.id === rootRouteId,
  })

  const [activeTab, setActiveTab] = useState<"stack" | "raw">("stack")
  const [hideInternal, setHideInternal] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)

  const isNetworkError = isNetworkOrChunkError(error)
  const isDev = import.meta.env.DEV

  const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred"
  const errorName = error instanceof Error ? error.name : "RuntimeError"
  const errorStack = error instanceof Error ? error.stack : undefined
  const extractedSource = extractSourceFromError(error)

  const stackFrames = useMemo(() => parseStackTrace(errorStack), [errorStack])
  const visibleFrames = useMemo(() => {
    if (!hideInternal) return stackFrames
    return stackFrames.filter((f) => !f.isInternal)
  }, [stackFrames, hideInternal])
  const hasDiagnostics = stackFrames.length > 0 || Boolean(errorStack)

  useEffect(() => {
    if (typeof document === "undefined") return
    const originalBodyOverflow = document.body.style.overflow
    const originalHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = "hidden"
    document.documentElement.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.documentElement.style.overflow = originalHtmlOverflow
    }
  }, [])

  useEffect(() => {
    console.error("Caught error in DefaultCatchBoundary: ", error)
  }, [error])

  // Auto-reload once in production if it's a chunk mismatch from a new deployment
  useEffect(() => {
    if (
      !isDev &&
      isNetworkError &&
      typeof window !== "undefined" &&
      navigator.onLine
    ) {
      const storageKey = "chunk_reload_attempted"
      const alreadyAttempted = sessionStorage.getItem(storageKey)
      if (!alreadyAttempted) {
        sessionStorage.setItem(storageKey, Date.now().toString())
        window.location.reload()
      }
    }
  }, [isDev, isNetworkError])

  const handleCopy = () => {
    const textToCopy = errorStack
      ? `${errorMessage}\n\n${errorStack}`
      : errorMessage
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(textToCopy).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      })
    }
  }

  const handleRetry = () => {
    setIsRetrying(true)
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("chunk_reload_attempted")
      if (isNetworkError) {
        window.location.reload()
        return
      }
    }
    router.invalidate().finally(() => setIsRetrying(false))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-md sm:p-6">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="error-boundary-title"
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium",
                isNetworkError
                  ? "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-destructive/25 bg-destructive/10 text-destructive"
              )}
            >
              {isNetworkError ? (
                <WifiOff className="size-3" aria-hidden="true" />
              ) : (
                <AlertCircle className="size-3" aria-hidden="true" />
              )}
              <span>{isNetworkError ? "Network Error" : errorName}</span>
            </span>

            <span className="hidden truncate font-mono text-[11px] text-muted-foreground sm:inline">
              {isDev ? "Development" : "Runtime"}
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleCopy}
            className="gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">
                  Copied
                </span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>

        {/* Error Summary */}
        <div className="shrink-0 space-y-3 border-b border-border/70 bg-muted/20 px-5 py-5">
          <h1
            id="error-boundary-title"
            className="text-base leading-snug font-semibold tracking-tight break-words text-foreground select-text sm:text-lg"
          >
            {errorMessage}
          </h1>

          {extractedSource ? (
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="shrink-0 text-muted-foreground/70">Source</span>
              <code className="min-w-0 truncate rounded-md border border-border/70 bg-background px-2 py-0.5 text-[11px] text-foreground/85 select-text">
                {extractedSource}
              </code>
            </div>
          ) : null}

          {!hasDiagnostics ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {isNetworkError
                ? "Unable to reach the dev server or fetch this module. Check your connection and try reloading."
                : "An unexpected error interrupted rendering. You can retry or return to the previous page."}
            </p>
          ) : null}
        </div>

        {/* Diagnostics (only rendered when stack/trace exists) */}
        {hasDiagnostics ? (
          <>
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-muted/10 px-5 py-2 font-mono text-xs">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("stack")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors",
                    activeTab === "stack"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Layers className="size-3.5" />
                  <span>Call Stack</span>
                  {stackFrames.length > 0 ? (
                    <span className="py-0.2 rounded-full bg-background px-1.5 text-[10px] text-muted-foreground">
                      {stackFrames.length}
                    </span>
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("raw")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors",
                    activeTab === "raw"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Code2 className="size-3.5" />
                  <span>Raw Trace</span>
                </button>
              </div>

              {activeTab === "stack" && stackFrames.length > 0 ? (
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground">
                  <input
                    type="checkbox"
                    checked={hideInternal}
                    onChange={(e) => setHideInternal(e.target.checked)}
                    className="size-3.5 rounded border-border accent-primary"
                  />
                  <span className="hidden sm:inline">Hide internal</span>
                </label>
              ) : null}
            </div>

            <div className="max-h-72 min-h-0 flex-1 overflow-y-auto bg-background/50 p-4 select-text sm:p-5">
              {activeTab === "stack" ? (
                visibleFrames.length > 0 ? (
                  <div className="flex flex-col divide-y divide-border/50 font-mono text-xs">
                    {visibleFrames.map((frame, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {frame.method}
                          </span>
                          {frame.isInternal ? (
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                              internal
                            </span>
                          ) : null}
                        </div>
                        <span className="text-[11px] break-all text-muted-foreground">
                          {frame.location}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center font-mono text-xs text-muted-foreground">
                    {stackFrames.length === 0
                      ? "No structured call stack frames available."
                      : "All frames are internal framework calls."}
                  </p>
                )
              ) : (
                <pre className="overflow-x-auto rounded-lg border border-border/70 bg-muted/30 p-3.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground/85">
                  {errorStack || errorMessage}
                </pre>
              )}
            </div>
          </>
        ) : null}

        {/* Footer Actions */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/70 bg-muted/20 px-5 py-3">
          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
            Press <Kbd>⌘R</Kbd> or retry below
          </span>

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            {!isRoot ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.history.back()}
              >
                <ChevronLeft className="size-3.5" />
                Go Back
              </Button>
            ) : (
              <Button type="button" variant="outline" size="sm" asChild>
                <Link to="/">
                  <Home className="size-3.5" />
                  Home
                </Link>
              </Button>
            )}

            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleRetry}
              disabled={isRetrying}
            >
              <RefreshCw
                className={cn("size-3.5", isRetrying && "animate-spin")}
              />
              <span>Try Again</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DefaultCatchBoundary
