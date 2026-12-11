import type React from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import type {
  FileRejection,
  SampleFileInput,
  UploadFileItem,
  UseFileUploadOptions,
} from "./types"
import {
  clamp,
  formatBytes,
  isMimeAllowed,
  parseFileToItem,
  parseSampleToItem,
  uploadFileWithXHR,
} from "./utils"

const DEFAULT_STORAGE_KEY = "byphongphan_file_upload_session_v1"

export function useFileUpload(options: UseFileUploadOptions = {}) {
  const {
    initialFiles = [],
    maxFiles = 5,
    maxConcurrent = 2,
    maxSizeMB = 5,
    allowedMimes = ["*/*"],
    serverDelayMs = 900,
    mode = "simulated",
    uploadUrl = "https://httpbin.org/post",
    onUpload,
    onRevert,
    onReject,
    storageKey = DEFAULT_STORAGE_KEY,
  } = options

  const [queue, setQueue] = useState<UploadFileItem[]>(initialFiles)
  const [errors, setErrors] = useState<FileRejection[]>([])
  const [isDragging, setIsDragging] = useState(false)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const queueRef = useRef<UploadFileItem[]>(queue)
  queueRef.current = queue

  const activeRunnersRef = useRef<
    Record<string, { controller: AbortController; raf: number }>
  >({})
  const timersRef = useRef<number[]>([])

  const optionsRef = useRef({
    maxFiles,
    maxConcurrent,
    maxSizeMB,
    allowedMimes,
    serverDelayMs,
    mode,
    uploadUrl,
    onUpload,
    onRevert,
    onReject,
    storageKey,
  })
  optionsRef.current = {
    maxFiles,
    maxConcurrent,
    maxSizeMB,
    allowedMimes,
    serverDelayMs,
    mode,
    uploadUrl,
    onUpload,
    onRevert,
    onReject,
    storageKey,
  }

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  useEffect(() => {
    const runners = activeRunnersRef.current
    const timers = timersRef.current
    return () => {
      timers.forEach(clearTimeout)
      Object.values(runners).forEach((runner) => {
        if (runner.raf) cancelAnimationFrame(runner.raf)
        runner.controller.abort()
      })
    }
  }, [])

  const updateItem = useCallback(
    (
      itemId: string,
      updater:
        Partial<UploadFileItem> | ((item: UploadFileItem) => UploadFileItem)
    ) => {
      setQueue((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? typeof updater === "function"
              ? updater(item)
              : { ...item, ...updater }
            : item
        )
      )
    },
    []
  )

  const persistCompleted = useCallback((item: UploadFileItem) => {
    const key = optionsRef.current.storageKey
    if (!key) return
    try {
      const existing = JSON.parse(localStorage.getItem(key) || "[]") as Array<
        Partial<UploadFileItem>
      >
      const filtered = existing.filter((x) => x.name !== item.name)
      const entry = {
        id: item.id,
        name: item.name,
        ext: item.ext,
        mime: item.mime,
        size: item.size,
        tint: item.tint,
        serverId: item.serverId,
      }
      localStorage.setItem(
        key,
        JSON.stringify([entry, ...filtered].slice(0, 8))
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [])

  const finishServerProcess = useCallback(
    (item: UploadFileItem, resolvedServerId?: string) => {
      updateItem(item.id, {
        status: "processing",
        progress: 100,
        speedMBs: 0,
      })

      scheduleTimer(() => {
        const serverId =
          resolvedServerId ??
          `srv_${Math.floor(1000 + Math.random() * 9000)}_${item.ext.toLowerCase()}`
        const completed: UploadFileItem = {
          ...item,
          status: "done",
          progress: 100,
          speedMBs: 0,
          serverId,
        }
        delete activeRunnersRef.current[item.id]
        updateItem(item.id, completed)
        persistCompleted(completed)
      }, optionsRef.current.serverDelayMs)
    },
    [persistCompleted, scheduleTimer, updateItem]
  )

  const startFileUpload = useCallback(
    async (item: UploadFileItem) => {
      if (activeRunnersRef.current[item.id]) return

      const controller = new AbortController()
      activeRunnersRef.current[item.id] = { controller, raf: 0 }

      updateItem(item.id, {
        status: "uploading",
        progress: 0,
        speedMBs: 0,
        errorMessage: null,
      })

      const {
        onUpload: customUpload,
        mode: currentMode,
        uploadUrl: url,
      } = optionsRef.current

      if (customUpload) {
        try {
          const result = await customUpload({
            item,
            signal: controller.signal,
            onProgress: (percent, speedMBs) => {
              updateItem(item.id, {
                status: "uploading",
                progress: clamp(percent, 0, 100),
                speedMBs,
              })
            },
          })
          if (!controller.signal.aborted) {
            finishServerProcess(item, result?.serverId)
          }
        } catch (err) {
          delete activeRunnersRef.current[item.id]
          if (err instanceof Error && err.name === "AbortError") return
          updateItem(item.id, {
            status: "error",
            speedMBs: 0,
            errorMessage: err instanceof Error ? err.message : "Upload failed",
          })
        }
        return
      }

      if (currentMode === "xhr") {
        const blob =
          item.rawFile ??
          new File(
            [new Uint8Array(Math.min(item.size, 250 * 1024))],
            item.name,
            { type: item.mime || "application/octet-stream" }
          )

        const start = performance.now()
        try {
          await uploadFileWithXHR({
            url,
            file: blob,
            signal: controller.signal,
            onProgress: (percent, loaded) => {
              const elapsed = Math.max(0.1, (performance.now() - start) / 1000)
              const speedMBs = Number((loaded / 1e6 / elapsed).toFixed(1))
              updateItem(item.id, {
                status: "uploading",
                progress: clamp(percent, 0, 100),
                speedMBs,
              })
            },
          })
          finishServerProcess(item)
        } catch (err) {
          delete activeRunnersRef.current[item.id]
          if (err instanceof Error && err.name === "AbortError") return
          updateItem(item.id, {
            status: "error",
            speedMBs: 0,
            errorMessage: "Network / CORS error",
          })
        }
        return
      }

      // Simulated stream with smooth monotonic progression
      let progress = 0
      let prevTime = 0
      let lastSpeedUpdate = 0
      let lastReportedPct = -1
      const durationSec = 2.4 + Math.min(1.4, item.size / 5e6) * 0.6
      const baseSpeed = item.size / 1e6 / durationSec
      let currentSpeed = Number(baseSpeed.toFixed(1))

      const tick = (now: number) => {
        if (controller.signal.aborted) return
        const dt = prevTime ? Math.min(0.05, (now - prevTime) / 1000) : 0
        prevTime = now

        const factor = 0.9 + 0.15 * Math.sin(now * 0.0025)
        const step = (dt / durationSec) * factor
        progress = Math.min(1, progress + step)

        if (optionsRef.current.mode === "error" && progress >= 0.65) {
          delete activeRunnersRef.current[item.id]
          updateItem(item.id, {
            status: "error",
            progress: 65,
            speedMBs: 0,
            errorMessage: "Connection lost at 65%",
          })
          return
        }

        if (progress >= 1) {
          finishServerProcess(item)
          return
        }

        if (now - lastSpeedUpdate > 300) {
          lastSpeedUpdate = now
          currentSpeed = Number((baseSpeed * factor).toFixed(1))
        }

        const pct = Math.round(progress * 100)
        if (pct !== lastReportedPct) {
          lastReportedPct = pct
          updateItem(item.id, {
            status: "uploading",
            progress: pct,
            speedMBs: currentSpeed,
          })
        }

        if (activeRunnersRef.current[item.id]) {
          activeRunnersRef.current[item.id].raf = requestAnimationFrame(tick)
        }
      }

      activeRunnersRef.current[item.id].raf = requestAnimationFrame(tick)
    },
    [finishServerProcess, updateItem]
  )

  // Concurrency scheduler
  useEffect(() => {
    const activeCount = queue.filter(
      (item) => item.status === "uploading" || item.status === "processing"
    ).length
    const slots = maxConcurrent - activeCount
    if (slots <= 0) return

    const nextBatch = queue
      .filter((item) => item.status === "queued")
      .slice(0, slots)

    for (const item of nextBatch) {
      startFileUpload(item)
    }
  }, [queue, maxConcurrent, startFileUpload])

  const validateItems = useCallback((candidates: UploadFileItem[]) => {
    const accepted: UploadFileItem[] = []
    const rejections: FileRejection[] = []
    const {
      maxFiles: limit,
      maxSizeMB: maxMB,
      allowedMimes: mimes,
    } = optionsRef.current
    const currentCount = queueRef.current.length

    for (const candidate of candidates) {
      if (currentCount + accepted.length >= limit) {
        rejections.push({
          fileName: candidate.name,
          reason: "max-files",
          message: `Maximum ${limit} files allowed in the queue.`,
        })
        break
      }

      if (!isMimeAllowed(candidate, mimes)) {
        rejections.push({
          fileName: candidate.name,
          reason: "mime-type",
          message: `"${candidate.name}" (.${candidate.ext}) is not an allowed format.`,
        })
        continue
      }

      if (candidate.size > maxMB * 1e6) {
        rejections.push({
          fileName: candidate.name,
          reason: "max-size",
          message: `"${candidate.name}" (${formatBytes(candidate.size)}) exceeds the ${maxMB} MB limit.`,
        })
        continue
      }

      accepted.push(candidate)
    }

    return { accepted, rejections }
  }, [])

  const enqueueItems = useCallback(
    (candidates: UploadFileItem[]) => {
      if (candidates.length === 0) return { accepted: [], rejections: [] }

      const { accepted, rejections } = validateItems(candidates)

      if (accepted.length > 0) {
        setQueue((current) => [...accepted, ...current])
      }

      if (rejections.length > 0) {
        setErrors(rejections)
        if (optionsRef.current.onReject) {
          for (const rejection of rejections) {
            optionsRef.current.onReject(rejection)
          }
        }
      } else if (accepted.length > 0) {
        setErrors([])
      }

      return { accepted, rejections }
    },
    [validateItems]
  )

  const validateFiles = useCallback(
    (files: FileList | File[]) => {
      const parsed = Array.from(files).map(parseFileToItem)
      const { rejections } = validateItems(parsed)
      return {
        isValid: rejections.length === 0,
        errors: rejections,
      }
    },
    [validateItems]
  )

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const parsed = Array.from(files).map(parseFileToItem)
      return enqueueItems(parsed)
    },
    [enqueueItems]
  )

  const addSamples = useCallback(
    (samples: SampleFileInput[]) => {
      const parsed = samples.map(parseSampleToItem)
      return enqueueItems(parsed)
    },
    [enqueueItems]
  )

  const clearValidation = useCallback(() => {
    setErrors([])
  }, [])

  const removeFile = useCallback((itemId: string) => {
    const runner = activeRunnersRef.current[itemId]
    if (runner) {
      if (runner.raf) cancelAnimationFrame(runner.raf)
      runner.controller.abort()
      delete activeRunnersRef.current[itemId]
    }
    setQueue((prev) => prev.filter((item) => item.id !== itemId))
  }, [])

  const retryFile = useCallback(
    (itemId: string) => {
      updateItem(itemId, {
        status: "queued",
        progress: 0,
        speedMBs: 0,
        errorMessage: null,
      })
    },
    [updateItem]
  )

  const revertFile = useCallback(
    async (item: UploadFileItem) => {
      updateItem(item.id, { status: "reverting" })
      try {
        if (optionsRef.current.onRevert) {
          await optionsRef.current.onRevert(item)
        } else {
          await new Promise<void>((resolve) => {
            scheduleTimer(resolve, 650)
          })
        }

        const key = optionsRef.current.storageKey
        if (key && item.serverId) {
          try {
            const existing = JSON.parse(
              localStorage.getItem(key) || "[]"
            ) as Array<Partial<UploadFileItem>>
            localStorage.setItem(
              key,
              JSON.stringify(
                existing.filter((x) => x.serverId !== item.serverId)
              )
            )
          } catch {
            // Ignore storage errors
          }
        }

        setQueue((prev) => prev.filter((x) => x.id !== item.id))
      } catch (err) {
        updateItem(item.id, {
          status: "error",
          errorMessage: err instanceof Error ? err.message : "Revert failed",
        })
      }
    },
    [scheduleTimer, updateItem]
  )

  const clearAll = useCallback(() => {
    Object.values(activeRunnersRef.current).forEach((runner) => {
      if (runner.raf) cancelAnimationFrame(runner.raf)
      runner.controller.abort()
    })
    activeRunnersRef.current = {}
    setQueue([])
    setErrors([])
  }, [])

  const restoreSession = useCallback((fallbackFiles: UploadFileItem[] = []) => {
    const key = optionsRef.current.storageKey
    let saved: UploadFileItem[] = []
    if (key) {
      try {
        saved = JSON.parse(
          localStorage.getItem(key) || "[]"
        ) as UploadFileItem[]
      } catch {
        saved = []
      }
    }

    const source = saved.length > 0 ? saved : fallbackFiles
    if (source.length === 0) return

    setQueue((prev) => {
      const existingNames = new Set(prev.map((x) => x.name))
      const restored = source
        .filter((x) => !existingNames.has(x.name))
        .map((x) => ({
          ...x,
          id: `restored-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          status: "done" as const,
          progress: 100,
          speedMBs: 0,
          restored: true,
        }))
      return [...restored, ...prev]
    })
  }, [])

  const stats = useMemo(() => {
    const total = queue.length
    const active = queue.filter(
      (x) => x.status === "uploading" || x.status === "processing"
    ).length
    const queued = queue.filter((x) => x.status === "queued").length
    const done = queue.filter((x) => x.status === "done").length
    const avgProgress =
      total > 0
        ? Math.round(
            queue.reduce((acc, item) => acc + (item.progress || 0), 0) / total
          )
        : 0
    return { total, active, queued, done, avgProgress }
  }, [queue])

  const lastError = errors[errors.length - 1] ?? null
  const isValid = errors.length === 0

  const openFileDialog = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const getInputProps = useCallback(
    (props?: React.InputHTMLAttributes<HTMLInputElement>) => {
      const acceptAttr =
        allowedMimes.includes("*/*") || allowedMimes.length === 0
          ? undefined
          : allowedMimes.join(",")

      return {
        ...props,
        ref: inputRef,
        type: "file" as const,
        multiple: maxFiles > 1,
        accept: props?.accept ?? acceptAttr,
        className: props?.className ?? "hidden",
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
          if (event.target.files && event.target.files.length > 0) {
            addFiles(event.target.files)
          }
          event.target.value = ""
          props?.onChange?.(event)
        },
      }
    },
    [addFiles, allowedMimes, maxFiles]
  )

  const getDropzoneProps = useCallback(
    (
      props?: React.HTMLAttributes<HTMLElement> & {
        /** Whether clicking the dropzone opens the file picker. @default true */
        clickable?: boolean
      }
    ) => {
      const { clickable = true, onClick, ...restProps } = props ?? {}
      return {
        ...restProps,
        ...(clickable
          ? {
              onClick: (event: React.MouseEvent<HTMLElement>) => {
                const target = event.target as HTMLElement | null
                const nestedInteractive = target?.closest(
                  "button, a, input, select, textarea, [role='button']"
                )
                if (
                  !nestedInteractive ||
                  nestedInteractive === event.currentTarget
                ) {
                  openFileDialog()
                }
                onClick?.(event)
              },
            }
          : onClick
            ? { onClick }
            : {}),
        onDragOver: (event: React.DragEvent<HTMLElement>) => {
          event.preventDefault()
          event.stopPropagation()
          if (!isDragging) setIsDragging(true)
          restProps.onDragOver?.(event)
        },
        onDragLeave: (event: React.DragEvent<HTMLElement>) => {
          event.preventDefault()
          event.stopPropagation()
          setIsDragging(false)
          restProps.onDragLeave?.(event)
        },
        onDrop: (event: React.DragEvent<HTMLElement>) => {
          event.preventDefault()
          event.stopPropagation()
          setIsDragging(false)
          if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
            addFiles(event.dataTransfer.files)
          }
          restProps.onDrop?.(event)
        },
      }
    },
    [addFiles, isDragging, openFileDialog]
  )

  return {
    queue,
    stats,
    isDragging,
    isValid,
    errors,
    lastError,
    validation: {
      isValid,
      errors,
      lastError,
      clear: clearValidation,
    },
    inputRef,
    openFileDialog,
    getInputProps,
    getDropzoneProps,
    maxFiles,
    maxConcurrent,
    maxSizeMB,
    allowedMimes,
    validateFiles,
    clearValidation,
    addFiles,
    addSamples,
    removeFile,
    retryFile,
    revertFile,
    clearAll,
    restoreSession,
  }
}

export type UseFileUploadReturn = ReturnType<typeof useFileUpload>
