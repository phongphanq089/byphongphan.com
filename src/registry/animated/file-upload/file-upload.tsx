import {
  AlertTriangle,
  FolderUp,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"

import { CardMatrixSweep } from "./card-matrix-sweep"
import { DotMatrixProgress } from "./dot-matrix-progress"
import { FileStatusBadge, FileTypeIcon } from "./file-icon"
import type {
  SampleFileInput,
  UploadFileItem,
  UploadFileStatus,
  UseFileUploadOptions,
} from "./types"
import { useFileUpload, type UseFileUploadReturn } from "./use-file-upload"
import { formatBytes } from "./utils"

export interface FileUploadProps extends UseFileUploadOptions {
  className?: string
  /** Optional external controller returned by `useFileUpload()`. */
  controller?: UseFileUploadReturn
  /** Optional sample files rendered as quick-add buttons below the queue. */
  sampleTray?: SampleFileInput[]
  /** Fallback files used when restoring a session. */
  restoreFallback?: UploadFileItem[]
  /** Label shown on the dropzone. */
  dropzoneTitle?: string
  /** Show inline validation alert banner when files are rejected. @default true */
  showValidationAlert?: boolean
}

export function FileUpload({
  className,
  controller,
  sampleTray,
  restoreFallback,
  dropzoneTitle = "Drop files here or click to browse",
  showValidationAlert = true,
  onReject,
  maxFiles = 5,
  maxConcurrent = 2,
  maxSizeMB = 5,
  allowedMimes = ["*/*"],
  ...hookOptions
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isShaking, setIsShaking] = useState(false)
  const [gulp, setGulp] = useState(false)
  const [sweepingIds, setSweepingIds] = useState<Record<string, boolean>>({})
  const [scrollMask, setScrollMask] = useState({ top: false, bottom: false })

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const shakeTimerRef = useRef<number | null>(null)
  const prevStatusRef = useRef<Record<string, UploadFileStatus>>({})
  const reducedMotion = useReducedMotion() ?? false

  const internalController = useFileUpload({
    ...hookOptions,
    maxFiles,
    maxConcurrent,
    maxSizeMB,
    allowedMimes,
    onReject,
  })

  const upload = controller ?? internalController
  const {
    queue,
    stats,
    errors,
    lastError,
    clearValidation,
    addFiles,
    addSamples,
    removeFile,
    retryFile,
    revertFile,
    clearAll,
    restoreSession,
  } = upload

  const effectiveMaxFiles = controller ? controller.maxFiles : maxFiles
  const effectiveMaxSizeMB = controller ? controller.maxSizeMB : maxSizeMB
  const effectiveMaxConcurrent = controller
    ? controller.maxConcurrent
    : maxConcurrent
  const effectiveAllowedMimes = controller
    ? controller.allowedMimes
    : allowedMimes

  useEffect(() => {
    if (errors.length === 0) return
    setIsShaking(false)
    requestAnimationFrame(() => setIsShaking(true))
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current)
    shakeTimerRef.current = window.setTimeout(() => setIsShaking(false), 400)
  }, [errors])

  useEffect(() => {
    const nextSweeps: string[] = []
    const nextMap: Record<string, UploadFileStatus> = {}

    for (const item of queue) {
      nextMap[item.id] = item.status
      const prev = prevStatusRef.current[item.id]
      if (
        item.status === "done" &&
        !item.restored &&
        (prev === "uploading" || prev === "processing")
      ) {
        nextSweeps.push(item.id)
      }
    }

    prevStatusRef.current = nextMap

    if (nextSweeps.length > 0 && !reducedMotion) {
      setSweepingIds((prev) => {
        const updated = { ...prev }
        for (const id of nextSweeps) updated[id] = true
        return updated
      })
    }
  }, [queue, reducedMotion])

  const updateScrollMask = useCallback(() => {
    const el = listRef.current
    if (!el) return
    const top = el.scrollTop > 4
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 4
    setScrollMask((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    )
  }, [])

  useEffect(() => {
    updateScrollMask()
    const el = listRef.current
    if (!el) return
    const observer = new ResizeObserver(updateScrollMask)
    observer.observe(el)
    return () => observer.disconnect()
  }, [queue.length, sweepingIds, updateScrollMask])

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current)
    }
  }, [])

  const triggerGulp = () => {
    setGulp(true)
    window.setTimeout(() => setGulp(false), 320)
  }

  const acceptAttr =
    effectiveAllowedMimes.includes("*/*") || effectiveAllowedMimes.length === 0
      ? undefined
      : effectiveAllowedMimes.join(",")

  const hasError = errors.length > 0 && lastError !== null

  return (
    <div className={cn("flex w-full flex-col gap-4 select-none", className)}>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptAttr}
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            triggerGulp()
            addFiles(e.target.files)
          }
          e.target.value = ""
        }}
      />

      {/* Interactive Dropzone */}
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={dropzoneTitle}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            fileInputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (!isDragging) setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(false)
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            triggerGulp()
            addFiles(e.dataTransfer.files)
          }
        }}
        animate={
          reducedMotion
            ? undefined
            : isShaking
              ? { x: [0, -8, 8, -5, 5, -2, 0] }
              : gulp
                ? { scale: 0.97 }
                : isDragging
                  ? { scale: 1.02 }
                  : { scale: 1, x: 0 }
        }
        transition={
          isShaking
            ? { duration: 0.36 }
            : { type: "spring", stiffness: 420, damping: 28 }
        }
        className={cn(
          "group relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed px-5 py-6 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
          hasError
            ? "border-rose-500/70 bg-rose-500/5"
            : isDragging
              ? "border-violet-500 bg-violet-500/5"
              : "border-border/80 bg-card hover:border-border hover:bg-muted/30"
        )}
      >
        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:-translate-y-0.5",
            hasError
              ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
              : isDragging
                ? "scale-105 border-violet-500 bg-violet-500 text-white"
                : "border-border/70 bg-muted/60 text-foreground"
          )}
        >
          <Upload className="size-4.5" />
        </div>

        <div className="space-y-1">
          <p
            className={cn(
              "text-sm font-semibold",
              hasError ? "text-rose-500" : "text-foreground"
            )}
          >
            {hasError
              ? lastError.message
              : isDragging
                ? "Release to add to queue"
                : dropzoneTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            Up to {effectiveMaxFiles} files · {effectiveMaxSizeMB} MB max ·{" "}
            {effectiveMaxConcurrent} concurrent
          </p>
        </div>
      </motion.div>

      {/* Inline Validation Alert */}
      <AnimatePresence initial={false}>
        {showValidationAlert && errors.length > 0 && (
          <motion.div
            role="alert"
            initial={reducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            className="flex items-start justify-between gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              <div className="flex flex-col gap-0.5">
                {errors.map((err, idx) => (
                  <span key={`${err.fileName}-${idx}`}>{err.message}</span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={clearValidation}
              aria-label="Dismiss validation errors"
              className="shrink-0 cursor-pointer rounded-sm p-0.5 text-rose-500/80 transition-colors hover:bg-rose-500/15 hover:text-rose-500"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Queue Header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground sm:gap-2">
          <span className="shrink-0">
            Queue ({stats.total}/{effectiveMaxFiles})
          </span>
          {stats.active > 0 && (
            <span className="shrink-0 rounded-sm bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-violet-500 sm:px-2">
              {stats.active}
              <span className="hidden sm:inline"> active</span> ·{" "}
              {stats.avgProgress}%
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {restoreFallback && restoreFallback.length > 0 && (
            <button
              type="button"
              onClick={() => restoreSession(restoreFallback)}
              className="shrink-0 cursor-pointer rounded-sm border border-border/70 bg-muted/50 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:px-2.5 sm:py-1 sm:text-[11px]"
            >
              Restore
            </button>
          )}
          {queue.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-border/70 bg-muted/50 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 sm:px-2.5 sm:py-1 sm:text-[11px]"
            >
              <Trash2 className="size-2.5 shrink-0 sm:size-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Queue Items */}
      <div
        ref={listRef}
        onScroll={updateScrollMask}
        style={{
          maskImage:
            scrollMask.top && scrollMask.bottom
              ? "linear-gradient(to bottom, transparent, black 20px, black calc(100% - 24px), transparent)"
              : scrollMask.bottom
                ? "linear-gradient(to bottom, black calc(100% - 24px), transparent)"
                : scrollMask.top
                  ? "linear-gradient(to bottom, transparent, black 20px, black)"
                  : undefined,
        }}
        className="no-scrollbar flex max-h-80 flex-col gap-2 overflow-y-auto"
      >
        <AnimatePresence initial={false}>
          {queue.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-muted/20 py-7 text-center"
            >
              <FolderUp className="mb-1.5 size-5 text-muted-foreground/60" />
              <p className="text-xs font-medium text-muted-foreground">
                No files in queue
              </p>
            </motion.div>
          ) : (
            queue.map((item) => {
              const isCompact = item.status === "done" && !sweepingIds[item.id]

              return (
                <motion.div
                  key={item.id}
                  layout={!reducedMotion}
                  initial={
                    reducedMotion ? false : { opacity: 0, y: -10, scale: 0.97 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, scale: 0.94, x: 16 }
                  }
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "relative flex shrink-0 flex-col overflow-hidden rounded-xl border border-border/70 bg-card shadow-2xs transition-[padding] duration-200",
                    isCompact ? "px-3 py-2.5" : "gap-2.5 p-3.5"
                  )}
                >
                  {sweepingIds[item.id] && (
                    <CardMatrixSweep
                      onComplete={() => {
                        setSweepingIds((prev) => {
                          if (!prev[item.id]) return prev
                          const next = { ...prev }
                          delete next[item.id]
                          return next
                        })
                      }}
                    />
                  )}
                  <div className="flex items-start gap-2.5 sm:items-center sm:gap-3">
                    <FileTypeIcon file={item} size={isCompact ? 28 : 36} />

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-xs font-semibold text-foreground">
                          {item.name}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                          {formatBytes(item.size)}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center">
                        <FileStatusBadge item={item} />
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {item.status === "done" && item.serverId && (
                        <button
                          type="button"
                          onClick={() => revertFile(item)}
                          aria-label={`Revert ${item.name}`}
                          title="Revert from server"
                          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-sm border border-amber-500/30 bg-amber-500/10 px-1.5 text-[10px] font-medium whitespace-nowrap text-amber-600 transition-colors hover:bg-amber-500/20 sm:h-7 sm:px-2 sm:text-[11px] dark:text-amber-400"
                        >
                          <Undo2 className="size-2.5 shrink-0 sm:size-3" />
                          <span>Revert</span>
                        </button>
                      )}

                      {item.status === "error" && (
                        <button
                          type="button"
                          onClick={() => retryFile(item.id)}
                          aria-label={`Retry ${item.name}`}
                          title="Retry upload"
                          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-sm border border-violet-500/30 bg-violet-500/10 px-1.5 text-[10px] font-medium whitespace-nowrap text-violet-600 transition-colors hover:bg-violet-500/20 sm:h-7 sm:px-2 sm:text-[11px] dark:text-violet-400"
                        >
                          <RotateCcw className="size-2.5 shrink-0 sm:size-3" />
                          <span>Retry</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => removeFile(item.id)}
                        disabled={item.status === "reverting"}
                        aria-label={`Remove ${item.name}`}
                        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-muted/60 text-muted-foreground transition-colors hover:bg-rose-500/15 hover:text-rose-500 disabled:opacity-40 sm:size-7"
                      >
                        <X className="size-3 sm:size-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Dot-Matrix LED Progress Bar (auto-collapses once completed & swept) */}
                  <AnimatePresence initial={false}>
                    {!isCompact && (
                      <motion.div
                        initial={
                          reducedMotion ? false : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          reducedMotion ? undefined : { height: 0, opacity: 0 }
                        }
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <DotMatrixProgress
                          progress={item.progress}
                          status={item.status}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })
          )}
        </AnimatePresence>
      </div>

      {/* Optional Sample Tray for quick interactive testing */}
      {sampleTray && sampleTray.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3">
          <span className="text-[11px] font-medium text-muted-foreground">
            Quick add:
          </span>
          {sampleTray.map((sample) => (
            <button
              key={sample.name}
              type="button"
              onClick={() => {
                triggerGulp()
                addSamples([sample])
              }}
              className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-sm border border-border/70 bg-muted/40 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-accent sm:px-2.5 sm:py-1 sm:text-[11px]"
            >
              <span
                className="size-1.5 shrink-0 rounded-xs"
                style={{ backgroundColor: sample.tint ?? "#8b5cf6" }}
              />
              <span className="truncate">{sample.name}</span>
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                {formatBytes(sample.size)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
