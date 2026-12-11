import { AlertTriangle, FileUp, FolderUp, Trash2, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  CardMatrixSweep,
  DotMatrixProgress,
  FileStatusBadge,
  FileTypeIcon,
  formatBytes,
  type SampleFileInput,
  type UploadFileItem,
  type UploadFileStatus,
  useFileUpload,
} from "@/registry/animated/file-upload"
import { Button } from "@/registry/ui/button"

const INITIAL_CARDS: UploadFileItem[] = [
  {
    id: "card-zip",
    name: "intro.zip",
    ext: "ZIP",
    mime: "application/zip",
    size: 246950,
    tint: "#F79009",
    status: "done",
    progress: 100,
    speedMBs: 0,
    serverId: "srv_112_zip",
  },
  {
    id: "card-img",
    name: "brand-image.png",
    ext: "PNG",
    mime: "image/png",
    size: 1460000,
    tint: "#079455",
    status: "done",
    progress: 100,
    speedMBs: 0,
    previewUrl: "/brand-image.png",
    serverId: "srv_224_png",
  },
  {
    id: "card-audio",
    name: "audio.mp3",
    ext: "MP3",
    mime: "audio/mpeg",
    size: 1460000,
    tint: "#7A5AF8",
    status: "done",
    progress: 100,
    speedMBs: 0,
    serverId: "srv_336_mp3",
  },
]

const SAMPLE_AUDIO: SampleFileInput = {
  name: "voice-memo.mp3",
  mime: "audio/mpeg",
  size: 1.9e6,
  tint: "#7A5AF8",
}

export function FileUploadCardGrid() {
  const {
    queue,
    stats,
    isDragging,
    lastError,
    clearValidation,
    getInputProps,
    getDropzoneProps,
    openFileDialog,
    addSamples,
    removeFile,
    clearAll,
  } = useFileUpload({
    initialFiles: INITIAL_CARDS,
    maxFiles: 6,
    maxConcurrent: 2,
    maxSizeMB: 10,
    storageKey: null,
  })

  const [sweepingIds, setSweepingIds] = useState<Record<string, boolean>>({})
  const prevStatusRef = useRef<Record<string, UploadFileStatus>>({})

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

    if (nextSweeps.length > 0) {
      setSweepingIds((prev) => {
        const updated = { ...prev }
        for (const id of nextSweeps) updated[id] = true
        return updated
      })
    }
  }, [queue])

  return (
    <div
      {...getDropzoneProps({ clickable: false })}
      className={`w-full max-w-xl space-y-3 rounded-xl border-2 border-dashed bg-card p-4 transition-colors ${
        isDragging ? "border-violet-500 bg-violet-500/5" : "border-border/80"
      }`}
    >
      <input {...getInputProps()} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">
          Files ({stats.total}/6)
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => addSamples([SAMPLE_AUDIO])}
          >
            + Sample
          </Button>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={openFileDialog}
          >
            <FileUp className="size-3.5" />
            Add files
          </Button>
          {queue.length > 0 && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={clearAll}
            >
              <Trash2 className="size-3.5" />
              Remove all
            </Button>
          )}
        </div>
      </div>

      {lastError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
        >
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="size-3.5 shrink-0" />
            {lastError.message}
          </span>
          <button
            type="button"
            onClick={clearValidation}
            aria-label="Dismiss error"
            className="cursor-pointer rounded-sm p-0.5 hover:bg-rose-500/15"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      {queue.length === 0 ? (
        <button
          type="button"
          onClick={openFileDialog}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border/60 bg-muted/20 py-10 text-center transition-colors hover:bg-muted/35"
        >
          <FolderUp className="size-5 text-muted-foreground/70" />
          <span className="text-xs font-medium text-muted-foreground">
            Drop files here or click to add
          </span>
        </button>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {queue.map((item) => {
            const isActive =
              item.status === "uploading" || item.status === "processing"
            return (
              <div
                key={item.id}
                className="relative flex flex-col overflow-hidden rounded-lg border border-border/70 bg-background"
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
                <button
                  type="button"
                  onClick={() => removeFile(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="absolute top-2 right-2 z-10 flex size-6 cursor-pointer items-center justify-center rounded-sm border border-border/70 bg-background/90 text-foreground shadow-xs transition-colors hover:bg-rose-500 hover:text-white"
                >
                  <X className="size-3" />
                </button>

                <div className="relative flex aspect-4/3 items-center justify-center bg-muted/40">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <FileTypeIcon file={item} size={36} showPreview={false} />
                  )}

                  {isActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/80 p-2.5 backdrop-blur-xs">
                      <FileStatusBadge item={item} />
                      <DotMatrixProgress
                        progress={item.progress}
                        status={item.status}
                        className="h-6"
                      />
                    </div>
                  )}
                </div>

                <div className="border-t border-border/60 p-2.5">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {item.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {formatBytes(item.size)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default FileUploadCardGrid
